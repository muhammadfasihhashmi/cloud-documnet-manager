"use client";

import { useRef, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { validateFile } from "@/helpers/document";
import { useUploadDocument } from "@/hooks/use-upload-document";

type DocumentUploadButtonProps = {
  className: string;
  children: ReactNode;
};

export function DocumentUploadButton({
  className,
  children,
}: DocumentUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutate: upload, isPending } = useUploadDocument();

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        tabIndex={-1}
        disabled={isPending}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";

          if (!file || isPending) {
            return;
          }

          const validation = validateFile(file);

          if (!validation.success) {
            toast.error(validation.message);
            return;
          }

          upload(file);
        }}
      />
      <Button
        type="button"
        className={className}
        disabled={isPending}
        aria-busy={isPending || undefined}
        onClick={() => inputRef.current?.click()}
      >
        {children}
      </Button>
    </>
  );
}
