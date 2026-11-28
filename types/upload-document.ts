export type UploadedDocument = {
  originalName: string;
  blobName: string;
  size: number;
  contentType: string;
};

export type UploadDocumentResponse = {
  success: true;
  message: string;
  document: UploadedDocument;
};

export type UploadErrorResponse = {
  success: false;
  message?: string;
};
