"use client";

import { signIn } from "next-auth/react";

import type { SignInInput } from "@/types/auth";

const safeLoginMessages = new Set([
  "Invalid email or password.",
  "Could not sign in. Please try again.",
  "Email and password are required.",
  "Enter a valid email address.",
]);

export async function signInWithCredentials({ email, password }: SignInInput) {
  let result;

  try {
    result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      redirectTo: "/",
    });
  } catch {
    throw new Error("Could not sign in. Please try again.");
  }

  if (!result || result.error || !result.ok) {
    const code = result?.code;

    throw new Error(
      typeof code === "string" && safeLoginMessages.has(code)
        ? code
        : result?.error === "CredentialsSignin"
          ? "Invalid email or password."
          : "Could not sign in. Please try again.",
    );
  }

  return result;
}
