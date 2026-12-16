import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import studioConfig from "../../sanity.config";
import { dataset, projectId } from "../../sanity/env";

interface WorkspaceConfig {
  name: string;
  title: string;
  basePath: string;
  projectId: string;
  dataset: string;
  schema: { types: Array<{ name?: string }> };
}

const workspaces = studioConfig as unknown as WorkspaceConfig[];

function workspaceTypes(workspace: WorkspaceConfig): Set<string> {
  return new Set((workspace.schema.types ?? []).map((type) => type.name ?? "").filter(Boolean));
}

describe("embedded multi-workspace Studio", () => {
  it("configures Production and Life Explorer as native workspaces", () => {
    expect(Array.isArray(workspaces)).toBe(true);
    expect(workspaces).toHaveLength(2);

    const production = workspaces.find((workspace) => workspace.name === "production");
    const lifeExplorer = workspaces.find((workspace) => workspace.name === "life-explorer");

    expect(production).toMatchObject({
      title: "BioTerraLab — Production",
      basePath: "/studio/production",
      projectId,
      dataset,
    });
    expect(lifeExplorer).toMatchObject({
      title: "Life Explorer",
      basePath: "/studio/life-explorer",
      projectId: "ild69yhn",
      dataset: "life_explorer",
    });
  });

  it("keeps Production as the default workspace at /studio", async () => {
    expect(workspaces[0]?.name).toBe("production");
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/studio",
          destination: "/studio/production",
          permanent: false,
        }),
      ]),
    );
  });

  it("keeps the schema systems isolated and registered", () => {
    const production = workspaces.find((workspace) => workspace.name === "production")!;
    const lifeExplorer = workspaces.find((workspace) => workspace.name === "life-explorer")!;

    const productionTypes = workspaceTypes(production);
    const lifeExplorerTypes = workspaceTypes(lifeExplorer);

    expect(productionTypes.has("plant")).toBe(true);
    expect(productionTypes.has("article")).toBe(true);
    expect(productionTypes.has("siteSettings")).toBe(true);
    expect(productionTypes.has("lifeSpecies")).toBe(false);

    expect(lifeExplorerTypes.has("lifeSpecies")).toBe(true);
    expect(lifeExplorerTypes.has("lifeTaxon")).toBe(true);
    expect(lifeExplorerTypes.has("lifeAppConfig")).toBe(true);
    expect(lifeExplorerTypes.has("lifeEcosystem")).toBe(true);
    expect(lifeExplorerTypes.has("plant")).toBe(false);

    const overlap = [...productionTypes].filter((type) => lifeExplorerTypes.has(type));
    expect(overlap).toEqual([]);
  });

  it("does not add write credentials to the public workspace config", () => {
    for (const workspace of workspaces) {
      expect(workspace).not.toHaveProperty("token");
      expect(workspace).not.toHaveProperty("apiToken");
    }
  });
});
