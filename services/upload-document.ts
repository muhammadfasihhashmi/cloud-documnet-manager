import type {
  UploadDocumentResponse,
  UploadErrorResponse,
} from "@/types/upload-document";

export async function uploadDocument(
  file: File,
): Promise<UploadDocumentResponse> {
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch("/api/documents/upload", {
      method: "POST",
      body,
    });
  } catch {
    throw new Error(`Could not upload ${file.name}.`);
  }
  let result: UploadDocumentResponse | UploadErrorResponse;
  try {
    result = (await response.json()) as
      | UploadDocumentResponse
      | UploadErrorResponse;
  } catch {
    throw new Error(`Could not upload ${file.name}.`);
  }
  if (!response.ok || !result.success) {
    throw new Error(result.message || `Could not upload ${file.name}.`);
  }
  return result;
}
