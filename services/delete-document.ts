type DeleteDocumentResponse = {
  success: true;
  message: string;
};

type DeleteErrorResponse = {
  success: false;
  message?: string;
};

export async function deleteDocument(
  blobName: string,
): Promise<DeleteDocumentResponse> {
  let response: Response;

  try {
    response = await fetch(
      `/api/documents/${encodeURIComponent(blobName)}`,
      { method: "DELETE" },
    );
  } catch {
    throw new Error("Could not delete the document.");
  }

  let result: DeleteDocumentResponse | DeleteErrorResponse;

  try {
    result = (await response.json()) as
      | DeleteDocumentResponse
      | DeleteErrorResponse;
  } catch {
    throw new Error("Could not delete the document.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not delete the document.");
  }

  return result;
}
