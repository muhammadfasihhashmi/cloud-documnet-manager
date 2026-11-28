import { errorResponse, isValidBlobName, originalFileName } from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { containerClient } from "@/lib/azure";

export async function GET(request: Request) {
  const user = await getRequestUser(request);

  if (!user) {
    return errorResponse("Unauthorized.", 401);
  }

  const blobName = new URL(request.url).searchParams.get("blobName")?.trim() ?? "";
  const prefix = `${user.id}/`;
  const fileName = blobName.startsWith(prefix) ? blobName.slice(prefix.length) : "";

  if (!blobName.startsWith(prefix) || !isValidBlobName(fileName)) {
    if (isAnotherUsersBlob(blobName)) {
      return errorResponse("Document not found.", 404);
    }

    return errorResponse("A valid blob name is required.", 400);
  }

  try {
    const blobClient = containerClient.getBlobClient(blobName);

    if (!(await blobClient.exists())) {
      return errorResponse("Document not found.", 404);
    }

    const download = await blobClient.download();
    const file = await readBlob(download.readableStreamBody);
    const filename = originalFileName(download.metadata, blobName);

    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": download.contentType || "application/octet-stream",
        "Content-Length": String(file.byteLength),
        "Content-Disposition": contentDisposition(filename),
      },
    });
  } catch (error) {
    console.error("Document download error:", error);

    return errorResponse("Could not download the document.", 500);
  }
}

function isAnotherUsersBlob(blobName: string) {
  const slash = blobName.indexOf("/");

  if (slash <= 0 || blobName.indexOf("/", slash + 1) !== -1) {
    return false;
  }

  return isValidBlobName(blobName.slice(slash + 1));
}

async function readBlob(stream: NodeJS.ReadableStream | undefined) {
  if (!stream) {
    throw new Error("The blob did not include a file body.");
  }

  const chunks: Uint8Array[] = [];

  for await (const chunk of stream) {
    chunks.push(chunk instanceof Uint8Array ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

function contentDisposition(filename: string) {
  const fallback = filename.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");

  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
