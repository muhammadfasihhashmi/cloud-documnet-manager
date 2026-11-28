import { hash } from "bcryptjs";

import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error("Registration error:", error);

    return errorResponse("Request must be valid JSON.", 400);
  }

  const input = readRegistration(body);

  if (!input.ok) {
    return errorResponse(input.message, 400);
  }

  const { name, email, password } = input;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return errorResponse("An account with this email already exists.", 409);
    }

    const passwordHash = await hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return Response.json(
      {
        success: true,
        message: "Account created successfully.",
        user,
      },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateEmail(error)) {
      return errorResponse("An account with this email already exists.", 409);
    }

    console.error("Registration error:", error);

    return errorResponse("Could not create the account.", 500);
  }
}

function readRegistration(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return { ok: false as const, message: "Name, email, and password are required." };
  }

  const { name, email, password } = body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return { ok: false as const, message: "Name, email, and password are required." };
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return {
      ok: false as const,
      message: "Name must be between 2 and 100 characters.",
    };
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false as const, message: "Enter a valid email address." };
  }

  if (password.length < 8) {
    return {
      ok: false as const,
      message: "Password must be at least 8 characters.",
    };
  }

  return {
    ok: true as const,
    name: trimmedName,
    email: normalizedEmail,
    password,
  };
}

function isDuplicateEmail(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function errorResponse(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}
