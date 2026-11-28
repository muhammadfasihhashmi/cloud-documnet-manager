import type { DocumentsResponse, StoredDocument } from "@/types/document";

export async function getDocuments(): Promise<StoredDocument[]> {
  let response: Response;

  try {
    response = await fetch("/api/documents");
  } catch {
    throw new Error("Could not load documents.");
  }

  let result: DocumentsResponse;

  try {
    result = (await response.json()) as DocumentsResponse;
  } catch {
    throw new Error("Could not load documents.");
  }

  if (!response.ok || !result.success || !result.documents) {
    throw new Error(result.message || "Could not load documents.");
  }

  return result.documents;
}
