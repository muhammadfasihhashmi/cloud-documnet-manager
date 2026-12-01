import "server-only";
import {
  BlobSASPermissions,
  BlobServiceClient,
  SASProtocol,
} from "@azure/storage-blob";

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;

if (!connectionString) {
  throw new Error("Azure Storage connection string is missing.");
}

if (!containerName) {
  throw new Error("Azure Storage container name is missing.");
}

export const containerClient = BlobServiceClient.fromConnectionString(
  connectionString,
).getContainerClient(containerName);

const UPLOAD_URL_LIFETIME_MS = 10 * 60 * 1000;
const UPLOAD_URL_CLOCK_SKEW_MS = 2 * 60 * 1000;

export async function createBlobUploadUrl(blobName: string) {
  const uploadUrl = await containerClient.getBlockBlobClient(blobName).generateSasUrl({
    // Create and write this one blob. Read, list, and delete are not granted.
    permissions: BlobSASPermissions.parse("cw"),
    startsOn: new Date(Date.now() - UPLOAD_URL_CLOCK_SKEW_MS),
    expiresOn: new Date(Date.now() + UPLOAD_URL_LIFETIME_MS),
    protocol: SASProtocol.Https,
  });

  assertRestrictedUploadUrl(uploadUrl, blobName);
  return uploadUrl;
}

export function logStorageError(label: string, error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown storage error";
  console.error(label, redactStorageError(message));
}

function assertRestrictedUploadUrl(uploadUrl: string, blobName: string) {
  let url: URL;

  try {
    url = new URL(uploadUrl);
  } catch {
    throw new Error("Could not create an upload URL.");
  }

  const path = decodeURIComponent(url.pathname);
  const permissions = url.searchParams.get("sp");
  const protocol = url.searchParams.get("spr");
  const resource = url.searchParams.get("sr");

  if (
    url.protocol !== "https:" ||
    permissions !== "cw" ||
    protocol !== "https" ||
    resource !== "b" ||
    url.searchParams.has("ss") ||
    url.searchParams.has("srt") ||
    !path.endsWith(`/${blobName}`)
  ) {
    throw new Error("Could not create an upload URL.");
  }
}

function redactStorageError(message: string) {
  return message
    .replace(/sig=[^&\s]+/gi, "sig=redacted")
    .replace(/AccountKey=[^;\s]+/gi, "AccountKey=redacted")
    .replace(/https?:\/\/\S+/gi, "[url]");
}
