import { errorResponse, isValidBlobName, originalFileName } from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { containerClient } from "@/lib/azure";

export async function GET(request: Request) {
  const user = await getRequestUser(request);

  if (!user) {
    return errorResponse("Unauthorized.", 401);
  }

  const prefix = `${user.id}/`;

  try {
    const documents = [];

    for await (const blob of containerClient.listBlobsFlat({
      includeMetadata: true,
      prefix,
    })) {
      const fileName = blob.name.slice(prefix.length);

      if (!blob.name.startsWith(prefix) || !isValidBlobName(fileName)) {
        continue;
      }

      documents.push({
        name: originalFileName(blob.metadata, blob.name),
        blobName: blob.name,
        size: blob.properties.contentLength ?? 0,
        contentType: blob.properties.contentType ?? "application/octet-stream",
        lastModified: blob.properties.lastModified?.toISOString() ?? null,
      });
    }

    documents.sort((a, b) => {
      const left = a.lastModified ? Date.parse(a.lastModified) : 0;
      const right = b.lastModified ? Date.parse(b.lastModified) : 0;
      return right - left;
    });

    return Response.json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error("Document list error:", error);

    return Response.json(
      {
        success: false,
        message: "Could not load documents.",
      },
      { status: 500 },
    );
  }
}
