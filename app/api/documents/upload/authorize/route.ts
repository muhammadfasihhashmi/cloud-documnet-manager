import { randomUUID } from "node:crypto";

import { errorResponse, validateFile } from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { createBlobUploadUrl, logStorageError } from "@/lib/azure";

export async function POST(request: Request) {
  const user = await getRequestUser(request);

  if (!user || !canOwnBlobs(user.id)) {
    return errorResponse("Unauthorized.", 401);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    logStorageError("Upload authorization error:", error);
    return errorResponse("Request must be valid JSON.", 400);
  }

  const candidate = readUploadCandidate(body);

  if (!candidate) {
    return errorResponse("A file name, size, and type are required.", 400);
  }

  const validation = validateFile(candidate);

  if (!validation.success) {
    return errorResponse(validation.message, validation.status);
  }

  const blobName = `${user.id}/${randomUUID()}.${validation.extension}`;

  try {
    const uploadUrl = await createBlobUploadUrl(blobName);

    return Response.json(
      {
        success: true,
        blobName,
        uploadUrl,
        contentType: validation.contentType,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    logStorageError("Upload authorization error:", error);
    return errorResponse("Could not start the upload. Please try again.", 500);
  }
}

function readUploadCandidate(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;
  const fileName = record.fileName;
  const size = record.size;
  const contentType = record.contentType;

  if (typeof fileName !== "string" || typeof contentType !== "string") {
    return null;
  }

  if (typeof size !== "number" || !Number.isFinite(size)) {
    return null;
  }

  const name = fileName.trim();

  if (
    name.length === 0 ||
    name.length > 255 ||
    name.includes("/") ||
    name.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(name)
  ) {
    return null;
  }

  return {
    name,
    size,
    type: contentType,
  };
}

function canOwnBlobs(userId: string) {
  return (
    userId.length > 0 &&
    !userId.includes("/") &&
    !userId.includes("\\") &&
    !userId.includes("..")
  );
}
