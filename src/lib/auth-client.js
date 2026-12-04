"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

let signingOutFlag = false;

export function setSigningOut(value) {
  signingOutFlag = Boolean(value);
}

export function isSigningOut() {
  return signingOutFlag;
}

export const { useSession, signIn, signUp, signOut } = authClient;
