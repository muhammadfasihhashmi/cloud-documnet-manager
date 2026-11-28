import { compare } from "bcryptjs";
import { SignJWT } from "jose";

import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVALID_CREDENTIALS = "Invalid email or password.";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error("Login error:", error);

    return errorResponse("Request must be valid JSON.", 400);
  }

  const input = readLogin(body);

  if (!input.ok) {
    return errorResponse(input.message, 400);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
      },
    });

    const passwordMatches = user
      ? await compare(input.password, user.passwordHash)
      : false;

    if (!user || !passwordMatches) {
      return errorResponse(INVALID_CREDENTIALS, 401);
    }

    const accessToken = await signAccessToken(user.id, user.email);

    return Response.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      accessToken,
    });
  } catch (error) {
    console.error("Login error:", error);

    return errorResponse("Could not sign in.", 500);
  }
}

function readLogin(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return { ok: false as const, message: "Email and password are required." };
  }

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== "string" || typeof password !== "string") {
    return { ok: false as const, message: "Email and password are required." };
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false as const, message: "Enter a valid email address." };
  }

  if (password.length === 0) {
    return { ok: false as const, message: "Email and password are required." };
  }

  return {
    ok: true as const,
    email: normalizedEmail,
    password,
  };
}

async function signAccessToken(userId: string, email: string) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not set.");
  }

  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(secret));
}

function errorResponse(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}
