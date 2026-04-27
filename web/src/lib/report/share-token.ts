import "server-only";

import { createHash, randomBytes } from "crypto";

export function generateShareToken() {
  return randomBytes(32).toString("base64url");
}

export function hashShareToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function buildShareTokenHint(token: string) {
  if (token.length <= 8) {
    return token;
  }

  return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

export function hashOptionalValue(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return createHash("sha256").update(value).digest("hex");
}

export function summarizeUserAgent(userAgent: string | null) {
  if (!userAgent) {
    return "unknown";
  }

  const normalized = userAgent.replace(/\s+/g, " ").trim();
  return normalized.length > 180 ? `${normalized.slice(0, 177)}...` : normalized;
}
