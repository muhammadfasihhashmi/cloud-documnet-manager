"use client";

import { useQuery } from "@tanstack/react-query";

import { documentsQueryKey } from "@/constants/query-keys";
import { getDocuments } from "@/services/get-documents";

export function useDocuments() {
  return useQuery({
    queryKey: documentsQueryKey,
    queryFn: getDocuments,
    staleTime: 30_000,
    retry: false,
  });
}
