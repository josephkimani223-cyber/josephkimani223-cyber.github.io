import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || "production";
const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION || "2026-05-20";

export const hasSanityConfig = Boolean(projectId && projectId !== "your_sanity_project_id");

export const sanityClient: SanityClient | null = hasSanityConfig
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published"
    })
  : null;

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function imageUrl(source: unknown, width = 1200) {
  if (!builder || !source) return undefined;
  return builder.image(source).width(width).auto("format").fit("max").url();
}

export async function fetchSanity<T>(query: string, params: Record<string, unknown> = {}) {
  if (!sanityClient) return null;
  return sanityClient.fetch<T>(query, params);
}
