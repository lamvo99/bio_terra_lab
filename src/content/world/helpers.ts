import type { WorldReference, WorldSpecies } from "@/types/world";

export const WORLD_REFERENCE_ACCESSED_AT = "2026-12-28";

export function reference(
  title: string,
  publisher: string,
  url: string,
  note?: string,
): WorldReference {
  return {
    title,
    publisher,
    url,
    accessedAt: WORLD_REFERENCE_ACCESSED_AT,
    ...(note ? { note } : {}),
  };
}

export function flora(
  id: string,
  commonName: string,
  scientificName: string,
  description: string,
  habitat: string,
  ecologicalRole: string,
  adaptations: string,
  extra: Pick<WorldSpecies, "relatedPlantSlug" | "relatedPlantIsAnalogue"> = {},
): WorldSpecies {
  return {
    id,
    commonName,
    scientificName,
    group: "flora",
    description,
    habitat,
    ecologicalRole,
    adaptations,
    ...extra,
  };
}

export function fauna(
  id: string,
  commonName: string,
  scientificName: string,
  description: string,
  habitat: string,
  ecologicalRole: string,
  adaptations: string,
): WorldSpecies {
  return {
    id,
    commonName,
    scientificName,
    group: "fauna",
    description,
    habitat,
    ecologicalRole,
    adaptations,
  };
}
