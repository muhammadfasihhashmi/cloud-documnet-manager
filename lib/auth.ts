import { jwtVerify } from "jose";

import { getBackendAccessToken } from "@/lib/server-auth";

export async function getRequestUser(request: Request) {
  if (request.headers.has("authorization")) {
    return getAuthenticatedUser(request);
  }

  const accessToken = await getBackendAccessToken();

  if (!accessToken) {
    return null;
  }

  return getAuthenticatedUser(
    new Request(request.url, {
      headers: { authorization: `Bearer ${accessToken}` },
    }),
  );
}

export async function getAuthenticatedUser(request: Request) {
  const header = request.headers.get("authorization");

  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  const token = header.slice("Bearer ".length).trim();

  if (!token) {
    return null;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error("JWT_SECRET is not set.");
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );
    const id = payload.sub;
    const email = payload.email;

    if (typeof id !== "string" || typeof email !== "string" || !id || !email) {
      return null;
    }

    return { id, email };
  } catch {
    return null;
  }
}
