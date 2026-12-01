import { validateFile } from "@/helpers/document";
import type {
  UploadDocumentResponse,
  UploadErrorResponse,
} from "@/types/upload-document";

type UploadAuthorization = {
  blobName: string;
  uploadUrl: string;
  contentType: string;
};

export async function uploadDocument(
  file: File,
): Promise<UploadDocumentResponse> {
  const validation = validateFile(file);

  if (!validation.success) {
    throw new Error(validation.message);
  }

  const authorization = await requestUploadAuthorization(file);
  const uploaded = await putFileInAzure(
    authorization.uploadUrl,
    file,
    authorization.contentType,
  );

  try {
    return await completeUpload(authorization.blobName, file.name);
  } catch (error) {
    if (uploaded === "stored") {
      throw error;
    }

    throw new Error(`Could not upload ${file.name}.`);
  }
}

async function requestUploadAuthorization(file: File) {
  let response: Response;

  try {
    response = await fetch("/api/documents/upload/authorize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        size: file.size,
        contentType: file.type,
      }),
      cache: "no-store",
    });
  } catch {
    throw new Error(`Could not upload ${file.name}.`);
  }

  const result = await readJson(response);

  if (!response.ok || !isAuthorization(result)) {
    throw new Error(messageFrom(result, `Could not upload ${file.name}.`));
  }

  if (
    !result.uploadUrl.startsWith("https://") ||
    result.blobName.includes("..") ||
    result.blobName.startsWith("/")
  ) {
    throw new Error(`Could not upload ${file.name}.`);
  }

  return result;
}

async function putFileInAzure(uploadUrl: string, file: File, contentType: string) {
  let response: Response;

  try {
    response = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": contentType,
        "x-ms-blob-type": "BlockBlob",
      },
      body: file,
      credentials: "omit",
      cache: "no-store",
    });
  } catch {
    // The browser can hide a completed Azure response when CORS headers are missing.
    // Completion then checks the blob and removes it if it is not valid.
    return "unconfirmed" as const;
  }

  if (!response.ok) {
    throw new Error(`Could not upload ${file.name}.`);
  }

  return "stored" as const;
}

async function completeUpload(blobName: string, fileName: string) {
  let response: Response;

  try {
    response = await fetch("/api/documents/upload/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blobName, fileName }),
      cache: "no-store",
    });
  } catch {
    throw new Error(`Could not upload ${fileName}.`);
  }

  const result = await readJson(response);

  if (!response.ok || !isUploadSuccess(result)) {
    throw new Error(messageFrom(result, `Could not upload ${fileName}.`));
  }

  return result;
}

async function readJson(response: Response) {
  try {
    return (await response.json()) as UploadDocumentResponse | UploadErrorResponse;
  } catch {
    return null;
  }
}

function isAuthorization(result: unknown): result is UploadAuthorization & { success: true } {
  if (typeof result !== "object" || result === null) {
    return false;
  }

  const record = result as Record<string, unknown>;

  return (
    record.success === true &&
    typeof record.blobName === "string" &&
    typeof record.uploadUrl === "string" &&
    typeof record.contentType === "string" &&
    record.blobName.length > 0 &&
    record.contentType.length > 0
  );
}

function isUploadSuccess(result: unknown): result is UploadDocumentResponse {
  if (typeof result !== "object" || result === null) {
    return false;
  }

  const record = result as Record<string, unknown>;
  const document = record.document;

  if (record.success !== true || typeof record.message !== "string") {
    return false;
  }

  if (typeof document !== "object" || document === null) {
    return false;
  }

  const uploaded = document as Record<string, unknown>;

  return (
    typeof uploaded.originalName === "string" &&
    typeof uploaded.blobName === "string" &&
    typeof uploaded.size === "number" &&
    typeof uploaded.contentType === "string"
  );
}

function messageFrom(result: unknown, fallback: string) {
  if (typeof result !== "object" || result === null || !("message" in result)) {
    return fallback;
  }

  const message = result.message;
  return typeof message === "string" && message.length > 0 ? message : fallback;
}
