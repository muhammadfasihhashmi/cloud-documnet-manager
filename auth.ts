import NextAuth, { CredentialsSignin, type User } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { rememberBackendAccessToken } from "@/lib/server-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials, request) => {
        const email = credentials.email;
        const password = credentials.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        if (email.length === 0 || password.length === 0) {
          return null;
        }

        return signInWithLoginApi(email, password, request);
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (!user) {
        return token;
      }

      token.sub = user.id;
      token.name = user.name;
      token.email = user.email;

      const accessToken = readAccessToken(user);

      if (accessToken) {
        token.accessToken = accessToken;
      }

      return token;
    },
    session({ session, token }) {
      rememberBackendAccessToken(token.accessToken);

      return {
        expires: session.expires,
        user: {
          id: token.sub ?? "",
          name: token.name ?? null,
          email: token.email ?? null,
        },
      };
    },
  },
});

async function signInWithLoginApi(
  email: string,
  password: string,
  request: Request,
) {
  try {
    const response = await fetch(new URL("/api/auth/login", request.url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const body: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      throw new LoginError(readSafeLoginMessage(body));
    }

    const result = readLoginSuccess(body);

    if (!result) {
      throw new LoginError("Could not sign in. Please try again.");
    }

    const user: User = {
      id: result.id,
      name: result.name,
      email: result.email,
    };

    return Object.assign(user, { accessToken: result.accessToken });
  } catch (error) {
    if (error instanceof LoginError) {
      throw error;
    }

    throw new LoginError("Could not sign in. Please try again.");
  }
}

const safeLoginMessages = new Set([
  "Invalid email or password.",
  "Could not sign in.",
  "Email and password are required.",
  "Enter a valid email address.",
]);

class LoginError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

function readSafeLoginMessage(body: unknown) {
  if (typeof body !== "object" || body === null || !("message" in body)) {
    return "Could not sign in. Please try again.";
  }

  const message = body.message;

  if (message === "Could not sign in.") {
    return "Could not sign in. Please try again.";
  }

  return typeof message === "string" && safeLoginMessages.has(message)
    ? message
    : "Could not sign in. Please try again.";
}

function readLoginSuccess(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;
  const user = record.user;

  if (record.success !== true || typeof user !== "object" || user === null) {
    return null;
  }

  const profile = user as Record<string, unknown>;

  if (
    typeof profile.id !== "string" ||
    typeof profile.name !== "string" ||
    typeof profile.email !== "string" ||
    typeof record.accessToken !== "string" ||
    profile.id.length === 0 ||
    record.accessToken.length === 0
  ) {
    return null;
  }

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    accessToken: record.accessToken,
  };
}

function readAccessToken(user: User) {
  if (!("accessToken" in user)) {
    return undefined;
  }

  const accessToken = user.accessToken;

  return typeof accessToken === "string" && accessToken.length > 0
    ? accessToken
    : undefined;
}
