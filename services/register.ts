import type { RegisterInput } from "@/types/auth";

type RegisterResponse = {
  success: true;
  message: string;
};

type RegisterErrorResponse = {
  success?: false;
  message?: string;
};

export async function registerAccount(
  input: RegisterInput,
): Promise<RegisterResponse> {
  let response: Response;

  try {
    response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("Could not create the account.");
  }

  let result: RegisterResponse | RegisterErrorResponse;

  try {
    result = (await response.json()) as
      | RegisterResponse
      | RegisterErrorResponse;
  } catch {
    throw new Error("Could not create the account.");
  }

  if (!response.ok || !result.success) {
    throw new Error(readSafeRegisterMessage(result.message));
  }

  return result;
}

const safeRegisterMessages = new Set([
  "An account with this email already exists.",
  "Could not create the account.",
  "Name, email, and password are required.",
  "Name must be between 2 and 100 characters.",
  "Enter a valid email address.",
  "Password must be at least 8 characters.",
]);

function readSafeRegisterMessage(message: unknown) {
  return typeof message === "string" && safeRegisterMessages.has(message)
    ? message
    : "Could not create the account.";
}
