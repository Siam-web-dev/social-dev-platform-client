import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { getMongoDb } from "./mongodb";

function normalizeOrigin(url) {
  return url ? url.trim().replace(/\/+$/, "") : "";
}

function resolveBaseUrl() {
  const explicit = normalizeOrigin(
    process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL
  );
  if (explicit) {
    return explicit;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${normalizeOrigin(process.env.VERCEL_URL)}`;
  }

  return "http://localhost:3000";
}

function resolveJwtClaimUrl(envValue, fallbackBaseUrl) {
  const explicit = normalizeOrigin(envValue);
  if (explicit) return explicit;

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`;
  }

  return fallbackBaseUrl;
}

const baseURL = resolveBaseUrl();
const jwtIssuer = resolveJwtClaimUrl(process.env.JWT_ISSUER, baseURL);
const jwtAudience = resolveJwtClaimUrl(process.env.JWT_AUDIENCE, baseURL);

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      jwtIssuer,
      process.env.VERCEL_URL ? `https://${normalizeOrigin(process.env.VERCEL_URL)}` : "",
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`
        : "",
      "https://social-dev-platform-client.vercel.app",
      "https://*.vercel.app",
      "http://localhost:3000",
    ].filter(Boolean)
  )
);

const socialProviders = {};

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  socialProviders.github = {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  };
}

const db = await getMongoDb();

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  advanced: {
    useSecureCookies: Boolean(process.env.VERCEL),
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders,
  plugins: [
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
    nextCookies(),
  ],
});
