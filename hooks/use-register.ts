"use client";

import { useMutation } from "@tanstack/react-query";

import { registerAccount } from "@/services/register";

export function useRegister() {
  return useMutation({
    mutationFn: registerAccount,
  });
}
