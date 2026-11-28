"use client";

import { useState } from "react";
import { ArrowDownToLine, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { useDeleteDocument } from "@/hooks/use-delete-document";
import { downloadDocument } from "@/services/download-document";
import type { DocumentItem } from "@/types/document";
import { DocumentFileIcon } from "./document-file-icon";
import { DocumentStatusBadge } from "./document-status-badge";

export function DocumentRow({ document }: { document: DocumentItem }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const deleteMutation = useDeleteDocument();
  const canDownload = Boolean(document.blobName);
  const canDelete = Boolean(document.blobName);

  async function handleDownload() {
    if (!document.blobName || isDownloading) {
      return;
    }

    setIsDownloading(true);

    try {
      await downloadDocument(document.blobName);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not download the document.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  function confirmDelete() {
    if (!document.blobName || deleteMutation.isPending) {
      return;
    }

    deleteMutation.mutate(document.blobName, {
      onSuccess: () => setConfirmOpen(false),
    });
  }

  return (
    <TableRow className="hover:bg-slate-50/80">
      <TableCell className="px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
            <DocumentFileIcon name={document.name} />
          </div>
          <div className="min-w-0">
            <p className="max-w-[260px] truncate text-sm font-medium text-slate-900 sm:max-w-[320px]">
              {document.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{document.type}</p>
          </div>
        </div>
      </TableCell>
      <TableCell className="whitespace-nowrap px-4 py-3.5 text-slate-600 sm:px-5">
        {document.size}
      </TableCell>
      <TableCell className="whitespace-nowrap px-4 py-3.5 text-slate-600 sm:px-5">
        {document.modified}
      </TableCell>
      <TableCell className="px-4 py-3.5 sm:px-5">
        <DocumentStatusBadge status={document.status} />
      </TableCell>
      <TableCell className="px-4 py-3.5 text-right sm:px-5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={!canDownload || isDownloading}
          aria-busy={isDownloading || undefined}
          title={
            isDownloading
              ? "Downloading…"
              : canDownload
                ? "Download"
                : "Download functionality will be added later"
          }
          aria-label={`Download ${document.name}`}
          className="text-slate-400"
          onClick={() => void handleDownload()}
        >
          <ArrowDownToLine size={17} />
        </Button>
        {canDelete ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={deleteMutation.isPending}
              title="Document actions"
              aria-label={`More actions for ${document.name}`}
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-slate-400"
                />
              }
            >
              <MoreHorizontal size={17} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                variant="destructive"
                disabled={deleteMutation.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            disabled
            title="Document actions will be added later"
            aria-label={`More actions for ${document.name}`}
            className="text-slate-400"
          >
            <MoreHorizontal size={17} />
          </Button>
        )}
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete document</DialogTitle>
              <DialogDescription>
                {document.name} will be permanently deleted. This cannot be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={deleteMutation.isPending}
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteMutation.isPending}
                onClick={confirmDelete}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </TableCell>
    </TableRow>
  );
}
