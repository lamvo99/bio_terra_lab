import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/**
 * Public read-only client. No token is attached, so it can only read
 * documents that are visible to anonymous users (published content).
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // The Sanity API is used directly rather than through the CDN. Responses are
  // cached by Next.js with tag-based revalidation, and direct API reads avoid a
  // second cache layer whose edge connections proved unreliable in testing.
  useCdn: false,
  perspective: "published",
  stega: false,
  timeout: 10_000,
  maxRetries: 2,
});

export default client;
