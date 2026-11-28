import "server-only";
import { BlobServiceClient } from "@azure/storage-blob";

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
