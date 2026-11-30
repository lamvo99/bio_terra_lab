import { makeId, validatePlan } from "@/features/scapes/lib/plan";
import type { LayoutPlan, ProjectLibrary, SavedProject } from "@/features/scapes/types";
import { MAX_PROJECTS, PLANNER_STORAGE_KEY } from "@/features/scapes/types";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createProject(plan: LayoutPlan, id = makeId("project")): SavedProject {
  return {
    id,
    name: plan.settings.name,
    updatedAt: new Date().toISOString(),
    plan,
  };
}

export function newLibrary(plan: LayoutPlan, id = makeId("project")): ProjectLibrary {
  const project = createProject(plan, id);
  return { version: 1, activeId: project.id, projects: [project] };
}

export function upsertProject(library: ProjectLibrary, plan: LayoutPlan, activeId = library.activeId): ProjectLibrary {
  const existing = library.projects.find((project) => project.id === activeId);
  const updated: SavedProject = {
    id: activeId,
    name: plan.settings.name,
    updatedAt: new Date().toISOString(),
    plan,
  };
  const projects = existing
    ? library.projects.map((project) => (project.id === activeId ? updated : project))
    : [...library.projects, updated];
  return { ...library, activeId, projects };
}

export function duplicateProject(library: ProjectLibrary, id: string): ProjectLibrary {
  if (library.projects.length >= MAX_PROJECTS) return library;
  const source = library.projects.find((project) => project.id === id);
  if (!source) return library;
  const copy = createProject(
    {
      ...source.plan,
      settings: { ...source.plan.settings, name: `${source.name} copy` },
    },
    makeId("project"),
  );
  return { ...library, activeId: copy.id, projects: [...library.projects, copy] };
}

export function deleteProject(library: ProjectLibrary, id: string, fallbackPlan: LayoutPlan): ProjectLibrary {
  const projects = library.projects.filter((project) => project.id !== id);
  if (projects.length === 0) return newLibrary(fallbackPlan);
  const first = projects[0];
  if (!first) return newLibrary(fallbackPlan);
  if (library.activeId === id) {
    return { ...library, activeId: first.id, projects };
  }
  return { ...library, projects };
}

export function readLibrary(storage?: StorageLike | null): ProjectLibrary | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return null;
    return parseLibrary(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function parseLibrary(input: unknown): ProjectLibrary | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<ProjectLibrary>;
  if (candidate.version !== 1 || typeof candidate.activeId !== "string" || !Array.isArray(candidate.projects)) {
    return null;
  }
  if (candidate.projects.length === 0 || candidate.projects.length > MAX_PROJECTS) return null;
  const ids = new Set<string>();
  const projects: SavedProject[] = [];
  for (const raw of candidate.projects) {
    if (!raw || typeof raw !== "object") return null;
    const project = raw as Partial<SavedProject>;
    if (typeof project.id !== "string" || !project.id || ids.has(project.id)) return null;
    if (typeof project.name !== "string" || typeof project.updatedAt !== "string") return null;
    if (!Number.isFinite(Date.parse(project.updatedAt))) return null;
    try {
      const plan = validatePlan(project.plan);
      ids.add(project.id);
      projects.push({
        id: project.id,
        name: project.name,
        updatedAt: project.updatedAt,
        plan,
      });
    } catch {
      return null;
    }
  }
  if (!projects.some((project) => project.id === candidate.activeId)) return null;
  return { version: 1, activeId: candidate.activeId, projects };
}

export function writeLibrary(library: ProjectLibrary, storage?: StorageLike | null): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(library));
    return true;
  } catch {
    return false;
  }
}

export function removeLibrary(storage?: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.removeItem(PLANNER_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private mode.
  }
}
