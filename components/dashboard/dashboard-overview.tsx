"use client";

import { useState } from "react";

import { DocumentsTable } from "@/components/documents/documents-table";
import {
  filterDocumentsByName,
  formatFileSize,
  toTableDocument,
  totalStorageBytes,
} from "@/helpers/document";
import { useDocuments } from "@/hooks/use-documents";
import { SummaryCards } from "./summary-cards";
import { UploadDropzone } from "./upload-dropzone";

export function DashboardOverview() {
  const { data, error, isPending } = useDocuments();
  const [search, setSearch] = useState("");
  const documents = data ?? [];
  const filteredDocuments = filterDocumentsByName(documents, search);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          Your documents
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Upload, organize, and manage your documents in the cloud.
        </p>
      </div>
      {isPending ? (
        <section className="rounded-lg border border-slate-200/80 bg-white px-5 py-12 text-center text-sm text-slate-500 shadow-sm shadow-slate-950/[0.02]">
          Loading documents…
        </section>
      ) : error ? (
        <section className="rounded-lg border border-rose-200 bg-white px-5 py-12 text-center text-sm text-rose-700 shadow-sm shadow-slate-950/[0.02]">
          {error instanceof Error
            ? error.message
            : "Could not load documents."}
        </section>
      ) : (
        <>
          <div className="grid items-stretch gap-3 lg:grid-cols-2">
            <SummaryCards
              totalDocuments={documents.length}
              storageUsed={formatFileSize(totalStorageBytes(documents))}
            />
            <UploadDropzone />
          </div>
          <DocumentsTable
            title="All documents"
            description="Search and review your stored documents"
            documents={filteredDocuments.map(toTableDocument)}
            emptyMessage={
              documents.length === 0
                ? "No documents yet."
                : "No documents match your search."
            }
            summary={`Showing ${filteredDocuments.length} documents`}
            searchValue={search}
            onSearchChange={setSearch}
          />
        </>
      )}
    </>
  );
}
