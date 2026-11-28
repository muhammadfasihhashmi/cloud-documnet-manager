"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { documentsQueryKey } from "@/constants/query-keys";
import { uploadDocument } from "@/services/upload-document";

export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadDocument,
    onMutate: (file) => {
      const toastId = toast.loading(`Uploading ${file.name}…`);
      return { toastId };
    },
    onSuccess: (result, _file, context) => {
      toast.success(result.message, { id: context.toastId });
      void queryClient.invalidateQueries({ queryKey: documentsQueryKey });
    },
    onError: (error, _file, context) => {
      toast.error(error.message, { id: context?.toastId });
    },
  });
}
