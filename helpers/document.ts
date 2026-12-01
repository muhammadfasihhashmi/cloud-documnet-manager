import type { DocumentItem, StoredDocument } from "@/types/document";

export const MAX_FILE_BYTES = 20 * 1024 * 1024;

type UploadCandidate = {
  name: string;
  size: number;
  type: string;
};

const BLOB_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]{1,10}$/i;

export function isValidBlobName(blobName: string) {
  return BLOB_NAME_PATTERN.test(blobName);
}

const ALLOWED_FILE_TYPES: Record<string, readonly string[]> = {
  pdf: ["application/pdf"],
  doc: ["application/msword"],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  gif: ["image/gif"],
  webp: ["image/webp"],
  zip: ["application/zip", "application/x-zip-compressed"],
  rar: ["application/vnd.rar", "application/x-rar-compressed"],
  "7z": ["application/x-7z-compressed"],
};

export function filterDocumentsByName(
  documents: readonly StoredDocument[],
  query: string,
) {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery.length === 0) {
    return documents.slice();
  }

  return documents.filter((document) =>
    document.name.toLowerCase().includes(normalizedQuery),
  );
}

export function toTableDocument(document: StoredDocument): DocumentItem {
  return {
    id: document.blobName,
    name: document.name,
    type: documentLabel(document),
    size: formatFileSize(document.size),
    modified: formatModified(document.lastModified),
    status: "Uploaded",
    blobName: document.blobName,
  };
}

export function originalFileName(
  metadata: Record<string, string> | undefined,
  blobName: string,
) {
  const stored = metadata?.originalfilename;

  if (!stored) {
    return blobName;
  }

  try {
    return decodeURIComponent(stored);
  } catch {
    return stored;
  }
}

type FileValidationResult =
  | { success: false; message: string; status: number }
  | { success: true; extension: string; contentType: string };

export function isAllowedStoredContentType(
  extension: string,
  contentType: string | undefined,
) {
  const allowed = ALLOWED_FILE_TYPES[extension];

  if (!allowed || !contentType) {
    return false;
  }

  const normalized = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return allowed.includes(normalized);
}

export function validateFile(file: UploadCandidate): FileValidationResult {
  if (!Number.isInteger(file.size) || file.size < 0) {
    return {
      success: false,
      message: "A valid file is required.",
      status: 400,
    };
  }

  if (file.size === 0) {
    return {
      success: false,
      message: "The uploaded file is empty.",
      status: 400,
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      success: false,
      message: "This file is too large. The maximum size is 20 MB.",
      status: 413,
    };
  }

  const extension = fileExtension(file.name);
  const allowedTypes = extension ? ALLOWED_FILE_TYPES[extension] : undefined;

  if (!extension || !allowedTypes) {
    return {
      success: false,
      message:
        "This file type is not supported. Upload a PDF, Word document, image, or archive.",
      status: 415,
    };
  }

  const reportedType = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  const typeIsGeneric =
    reportedType.length === 0 || reportedType === "application/octet-stream";

  if (!typeIsGeneric && !allowedTypes.includes(reportedType)) {
    return {
      success: false,
      message:
        "This file type is not supported. Upload a PDF, Word document, image, or archive.",
      status: 415,
    };
  }

  const contentType = allowedTypes.includes(reportedType)
    ? reportedType
    : allowedTypes[0];

  if (!contentType) {
    return {
      success: false,
      message:
        "This file type is not supported. Upload a PDF, Word document, image, or archive.",
      status: 415,
    };
  }

  return {
    success: true,
    extension,
    contentType,
  };
}

export function errorResponse(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}

function documentLabel(document: StoredDocument) {
  const extension = document.name.split(".").pop()?.toLowerCase();

  if (document.contentType === "application/pdf" || extension === "pdf") {
    return "PDF document";
  }

  if (
    extension === "doc" ||
    extension === "docx" ||
    document.contentType.includes("word")
  ) {
    return "Word document";
  }

  if (document.contentType.startsWith("image/")) {
    return "Image";
  }

  if (extension === "zip" || extension === "rar" || extension === "7z") {
    return "Archive";
  }

  return "Document";
}

export const DEMO_STORAGE_CAPACITY_BYTES = 10 * 1024 * 1024 * 1024;

export function totalStorageBytes(documents: readonly { size: number }[]) {
  return documents.reduce((total, document) => total + document.size, 0);
}

export function storagePercent(usedBytes: number) {
  return (usedBytes / DEMO_STORAGE_CAPACITY_BYTES) * 100;
}

export function formatStoragePercent(percent: number) {
  const bounded = Math.min(Math.max(percent, 0), 100);

  if (bounded > 0 && bounded < 0.1) {
    return "<0.1%";
  }

  if (bounded < 10) {
    return `${Number(bounded.toFixed(1))}%`;
  }

  return `${Math.round(bounded)}%`;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes < 10 ? kilobytes.toFixed(1) : Math.round(kilobytes)} KB`;
  }

  const megabytes = bytes / (1024 * 1024);

  if (megabytes < 1024) {
    return `${megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
  }

  const gigabytes = bytes / (1024 * 1024 * 1024);
  return `${gigabytes < 10 ? gigabytes.toFixed(1) : Math.round(gigabytes)} GB`;
}

function formatModified(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function fileExtension(filename: string) {
  const match = /\.([a-zA-Z0-9]{1,10})$/.exec(filename);
  return match?.[1].toLowerCase() ?? "";
}
