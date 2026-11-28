import { AsyncLocalStorage } from "node:async_hooks";

import { auth } from "@/auth";

type TokenBox = {
  accessToken: string | null;
};

const tokenBox = new AsyncLocalStorage<TokenBox>();

export function rememberBackendAccessToken(accessToken: unknown) {
  const box = tokenBox.getStore();

  if (!box) {
    return;
  }

  box.accessToken =
    typeof accessToken === "string" && accessToken.length > 0
      ? accessToken
      : null;
}

export async function getBackendAccessToken() {
  const box: TokenBox = { accessToken: null };
  const session = await tokenBox.run(box, () => auth());

  if (!session?.user?.id || !box.accessToken) {
    return null;
  }

  return box.accessToken;
}
