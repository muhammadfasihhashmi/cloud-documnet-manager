export async function downloadDocument(blobName: string) {
  let response: Response;

  try {
    response = await fetch(
      `/api/documents/download?blobName=${encodeURIComponent(blobName)}`,
    );
  } catch {
    throw new Error("Could not download the document.");
  }

  if (!response.ok) {
    let message = "Could not download the document.";

    try {
      const result = (await response.json()) as { message?: string };
      if (result.message) {
        message = result.message;
      }
    } catch {
      message = "Could not download the document.";
    }

    throw new Error(message);
  }

  const file = await response.blob();
  const filename =
    filenameFromHeader(response.headers.get("Content-Disposition")) ?? blobName;
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function filenameFromHeader(header: string | null) {
  if (!header) {
    return null;
  }

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header);

  if (encoded?.[1]) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      return encoded[1];
    }
  }

  return /filename="([^"]+)"/i.exec(header)?.[1] ?? null;
}
