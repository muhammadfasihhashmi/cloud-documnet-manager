"use client";

import { useMutation } from "@tanstack/react-query";

import { signInWithCredentials } from "@/services/sign-in-with-credentials";

export function useSignIn() {
  return useMutation({
    mutationFn: signInWithCredentials,
  });
}
