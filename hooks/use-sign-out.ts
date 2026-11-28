"use client";

import { useMutation } from "@tanstack/react-query";
import { signOut } from "next-auth/react";

async function signOutSession() {
  try {
    await signOut({ redirect: false, redirectTo: "/login" });
  } catch {
    throw new Error("Could not log out. Please try again.");
  }
}

export function useSignOut() {
  return useMutation({
    mutationFn: signOutSession,
  });
}
