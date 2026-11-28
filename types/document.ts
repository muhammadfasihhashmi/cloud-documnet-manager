export type DocumentStatus = "Not processed";

export type DocumentItem = {
  id: string;
  name: string;
  type: string;
  size: string;
  modified: string;
  status: DocumentStatus;
  blobName: string;
};

export type StoredDocument = {
  name: string;
  blobName: string;
  size: number;
  contentType: string;
  lastModified: string | null;
};

export type DocumentsResponse = {
  success: boolean;
  message?: string;
  documents?: StoredDocument[];
};
