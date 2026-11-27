import "server-only";

import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/**
 * Server-only client used by seed scripts, validation and any future
 * server actions that need to write. Never import this from a Client
 * Component — the write token must not reach the browser bundle.
 */
export function getServerWriteClient() {
  const token = process.env.SANITY_API_TOKEN;
  if (!token) {
    throw new Error(
      "SANITY_API_TOKEN is not set. Add it to .env.local (server-only) before running write operations.",
    );
  }

  return createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "raw",
    timeout: 20_000,
    maxRetries: 3,
  });
}

/** Server-side read client without CDN caching, used for freshness checks. */
export function getServerReadClient() {
  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    perspective: "published",
    timeout: 10_000,
    maxRetries: 2,
  });
}
