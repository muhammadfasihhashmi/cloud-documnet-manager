import { randomUUID } from "node:crypto";

import { errorResponse, validateFile } from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { containerClient } from "@/lib/azure";

export async function POST(request: Request) {
  const user = await getRequestUser(request);

  if (!user) {
    return errorResponse("Unauthorized.", 401);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Document upload error:", error);

    return errorResponse("Request must be multipart/form-data.", 400);
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return errorResponse('A file is required in the "file" field.', 400);
  }

  const validation = validateFile(file);

  if (!validation.success) {
    return errorResponse(validation.message, validation.status);
  }

  const blobName = `${user.id}/${randomUUID()}.${validation.extension}`;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: {
        blobContentType: validation.contentType,
      },
      metadata: {
        // Azure metadata values must be ASCII. Encoding keeps the original name.
        originalfilename: encodeURIComponent(file.name),
      },
    });

    return Response.json({
      success: true,
      message: `Uploaded ${file.name}.`,
      document: {
        originalName: file.name,
        blobName,
        size: file.size,
        contentType: validation.contentType,
      },
    });
  } catch (error) {
    console.error("Document upload error:", error);

    return errorResponse("Could not upload the document. Please try again.", 500);
  }
}
