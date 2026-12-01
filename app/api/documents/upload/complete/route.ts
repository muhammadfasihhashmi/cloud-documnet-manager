import {
  errorResponse,
  fileExtension,
  isAllowedStoredContentType,
  isValidBlobName,
  MAX_FILE_BYTES,
} from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { containerClient, logStorageError } from "@/lib/azure";

export async function POST(request: Request) {
  const user = await getRequestUser(request);

  if (!user) {
    return errorResponse("Unauthorized.", 401);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    logStorageError("Upload completion error:", error);
    return errorResponse("Request must be valid JSON.", 400);
  }

  const completion = readCompletion(body);

  if (!completion) {
    return errorResponse("A valid file name is required.", 400);
  }

  const owned = ownedBlobFileName(user.id, completion.blobName);

  if (!owned.ok) {
    return errorResponse(owned.message, owned.status);
  }

  const extension = fileExtension(owned.fileName);
  const blobClient = containerClient.getBlobClient(completion.blobName);

  try {
    const properties = await blobClient.getProperties();
    const size = properties.contentLength;
    const hadMetadata = Boolean(properties.metadata?.originalfilename);
    const originalName = readOriginalFileName(completion.fileName, extension);

    if (size === undefined || size <= 0) {
      await removeInvalidBlob(completion.blobName);
      return errorResponse("The uploaded file is empty.", 400);
    }

    if (size > MAX_FILE_BYTES) {
      await removeInvalidBlob(completion.blobName);
      return errorResponse(
        "This file is too large. The maximum size is 20 MB.",
        413,
      );
    }

    if (!isAllowedStoredContentType(extension, properties.contentType)) {
      await removeInvalidBlob(completion.blobName);
      return errorResponse(
        "This file type is not supported. Upload a PDF, Word document, image, or archive.",
        415,
      );
    }

    if (!originalName) {
      if (!hadMetadata) {
        await removeInvalidBlob(completion.blobName);
      }

      return errorResponse("A valid file name is required.", 400);
    }

    try {
      await blobClient.setMetadata({
        // Azure metadata values must be ASCII. Encoding keeps the original name.
        originalfilename: encodeURIComponent(originalName),
      });
    } catch (error) {
      if (!hadMetadata) {
        await removeInvalidBlob(completion.blobName);
      }

      logStorageError("Upload completion error:", error);
      return errorResponse("Could not finish the upload. Please try again.", 500);
    }

    return Response.json({
      success: true,
      message: `Uploaded ${originalName}.`,
      document: {
        originalName,
        blobName: completion.blobName,
        size,
        contentType: properties.contentType,
      },
    });
  } catch (error) {
    if (isNotFound(error)) {
      return errorResponse("The upload did not finish. Please try again.", 400);
    }

    logStorageError("Upload completion error:", error);
    return errorResponse("Could not finish the upload. Please try again.", 500);
  }
}

function readCompletion(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;

  if (typeof record.blobName !== "string" || typeof record.fileName !== "string") {
    return null;
  }

  const blobName = record.blobName.trim();
  const fileName = record.fileName.trim();

  if (blobName.length === 0 || fileName.length === 0) {
    return null;
  }

  return { blobName, fileName };
}

function readOriginalFileName(fileName: string, extension: string) {
  if (
    fileName.length > 255 ||
    fileName.includes("/") ||
    fileName.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(fileName) ||
    fileExtension(fileName) !== extension
  ) {
    return null;
  }

  return fileName;
}

function ownedBlobFileName(userId: string, blobName: string) {
  const prefix = `${userId}/`;
  const fileName = blobName.startsWith(prefix) ? blobName.slice(prefix.length) : "";

  if (!blobName.startsWith(prefix) || !isValidBlobName(fileName)) {
    if (isAnotherUsersBlob(blobName)) {
      return {
        ok: false as const,
        status: 404,
        message: "Document not found.",
      };
    }

    return {
      ok: false as const,
      status: 400,
      message: "A valid blob name is required.",
    };
  }

  return { ok: true as const, fileName };
}

function isAnotherUsersBlob(blobName: string) {
  const slash = blobName.indexOf("/");

  if (slash <= 0 || blobName.indexOf("/", slash + 1) !== -1) {
    return false;
  }

  return isValidBlobName(blobName.slice(slash + 1));
}

async function removeInvalidBlob(blobName: string) {
  try {
    await containerClient.getBlobClient(blobName).deleteIfExists();
  } catch (error) {
    logStorageError("Could not remove an invalid upload:", error);
  }
}

function isNotFound(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    error.statusCode === 404
  );
}
