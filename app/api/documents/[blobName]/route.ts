import { errorResponse, isValidBlobName } from "@/helpers/document";
import { getRequestUser } from "@/lib/auth";
import { containerClient } from "@/lib/azure";

type DeleteRouteContext = {
  params: Promise<{ blobName: string }>;
};

export async function DELETE(request: Request, { params }: DeleteRouteContext) {
  const user = await getRequestUser(request);

  if (!user) {
    return errorResponse("Unauthorized.", 401);
  }

  const { blobName: rawBlobName } = await params;
  let blobName = "";

  try {
    blobName = decodeURIComponent(rawBlobName).trim();
  } catch {
    blobName = "";
  }

  const prefix = `${user.id}/`;
  const fileName = blobName.startsWith(prefix) ? blobName.slice(prefix.length) : "";

  if (!blobName.startsWith(prefix) || !isValidBlobName(fileName)) {
    if (isAnotherUsersBlob(blobName)) {
      return errorResponse("Document not found.", 404);
    }

    return errorResponse("A valid blob name is required.", 400);
  }

  try {
    const blobClient = containerClient.getBlobClient(blobName);

    if (!(await blobClient.exists())) {
      return errorResponse("Document not found.", 404);
    }

    await blobClient.delete();

    return Response.json({
      success: true,
      message: "Document deleted.",
    });
  } catch (error) {
    console.error("Document delete error:", error);

    if (isNotFound(error)) {
      return errorResponse("Document not found.", 404);
    }

    return errorResponse("Could not delete the document.", 500);
  }
}

function isAnotherUsersBlob(blobName: string) {
  const slash = blobName.indexOf("/");

  if (slash <= 0 || blobName.indexOf("/", slash + 1) !== -1) {
    return false;
  }

  return isValidBlobName(blobName.slice(slash + 1));
}

function isNotFound(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    error.statusCode === 404
  );
}
