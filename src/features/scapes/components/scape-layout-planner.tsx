"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Field, SelectInput } from "@/components/tools/tool-ui";
import { calculateSubstrate, formatLitres } from "@/features/tools/lib/substrate";
import type { RecipeOption } from "@/features/tools/components/substrate-calculator";
import { LayoutCanvas } from "@/features/scapes/components/layout-canvas";
import { PlannerCatalog } from "@/features/scapes/components/planner-catalog";
import { PlannerInspector } from "@/features/scapes/components/planner-inspector";
import { PlannerIcon } from "@/features/scapes/components/icons";
import {
  addItem,
  compatibilitySummary,
  createEmptyPlan,
  createHardscapeItem,
  createPlantItem,
  createPlantMap,
  defaultSettings,
  derivePlantGroups,
  deriveWarnings,
  duplicateItem,
  parsePlanPayload,
  planToJson,
  removeItem,
  rotateItem,
  scaleItem,
  updateItem,
  updateSettings,
} from "@/features/scapes/lib/plan";
import { clampItemPosition, clampPlanItems, isOutsideTank } from "@/features/scapes/lib/geometry";
import { ECOSYSTEM_OPTIONS, HARDSCAPE_STYLE_OPTIONS, LIGHTING_OPTIONS } from "@/features/scapes/lib/options";
import {
  downloadPlanJson,
  downloadPlanSvg,
  openPrintWindow,
} from "@/features/scapes/lib/export";
import {
  createProject,
  deleteProject,
  duplicateProject,
  newLibrary,
  readLibrary,
  upsertProject,
  writeLibrary,
  type StorageLike,
} from "@/features/scapes/lib/storage";
import type {
  LayoutItem,
  LayoutPlan,
  LayoutSettings,
  PlannerGridStep,
  PlannerPlant,
  PlannerTab,
  PlannerView,
  PlantPreset,
  ProjectLibrary,
  ScapePreset,
} from "@/features/scapes/types";
import {
  HISTORY_LIMIT,
  MAX_IMPORT_BYTES,
  MAX_ITEMS,
  MAX_PROJECTS,
  MAX_TANK_CM,
  MIN_TANK_CM,
} from "@/features/scapes/types";
import { cn } from "@/lib/utils";

interface ScapeLayoutPlannerProps {
  plants: PlannerPlant[];
  recipes: RecipeOption[];
  presets: ScapePreset[];
  plantPreset?: PlantPreset | null;
  initialScape?: ScapePreset | null;
}

function SettingNumber({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "cm",
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [focused, value]);

  function commit() {
    const next = Number(draft);
    if (Number.isFinite(next)) {
      const clamped = Math.max(min, Math.min(max, next));
      setDraft(String(clamped));
      if (clamped !== value) onChange(clamped);
    } else {
      setDraft(String(value));
    }
  }

  return (
    <label htmlFor={id} className="block">
      <span className="block text-[0.75rem] font-medium text-ink">{label}</span>
      <span className="relative mt-1.5 block">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={draft}
          min={min}
          max={max}
          step={step}
          onFocus={() => setFocused(true)}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={() => {
            setFocused(false);
            commit();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="h-10 w-full rounded-[2px] border border-line bg-surface px-3 pr-8 text-[0.875rem] text-ink outline-none focus:border-brand"
        />
        <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-[0.6875rem] text-muted">{suffix}</span>
      </span>
    </label>
  );
}

function buildInitialPlan(
  scape: ScapePreset | null,
  preset: PlantPreset | null,
  plants: PlannerPlant[],
): LayoutPlan {
  let plan = createEmptyPlan(defaultSettings(scape));
  if (preset) {
    plan = updateSettings(plan, { name: `Build for ${preset.title}` });
    const plant = plants.find((entry) => entry.slug === preset.slug);
    if (plant) plan = addItem(plan, createPlantItem(plant, plan));
  }
  return plan;
}

export function ScapeLayoutPlanner({
  plants,
  recipes,
  presets,
  plantPreset = null,
  initialScape = null,
}: ScapeLayoutPlannerProps) {
  const plantsById = useMemo(() => createPlantMap(plants), [plants]);

  const initialPlan = useMemo(
    () => buildInitialPlan(initialScape, plantPreset, plants),
    [initialScape, plantPreset, plants],
  );
  const [activePlantPreset, setActivePlantPreset] = useState<PlantPreset | null>(plantPreset);

  const [plan, setPlan] = useState<LayoutPlan>(initialPlan);
  const planRef = useRef(plan);
  const [library, setLibrary] = useState<ProjectLibrary | null>(null);
  const libraryRef = useRef<ProjectLibrary | null>(null);
  const storageRef = useRef<StorageLike | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<PlannerTab>("add");
  const [view, setView] = useState<PlannerView>("top");
  const [gridStep, setGridStep] = useState<PlannerGridStep>(5);
  const [showLabels, setShowLabels] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);
  const pastRef = useRef<LayoutPlan[]>([]);
  const futureRef = useRef<LayoutPlan[]>([]);
  const dragStartRef = useRef<LayoutPlan | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const dialogCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  useEffect(() => {
    libraryRef.current = library;
  }, [library]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    let storage: StorageLike | null = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    storageRef.current = storage;
    const stored = readLibrary(storage);

    // Shared/bookmarked planner URLs (?plant=slug, ?scape=slug) are resolved
    // after hydration so the page itself stays statically generated.
    const params = new URLSearchParams(window.location.search);
    const plantSlug = params.get("plant");
    const scapeSlug = params.get("scape");
    const matchedScape = scapeSlug ? presets.find((preset) => preset.slug === scapeSlug) ?? null : initialScape;
    const matchedPlant = plantSlug ? plants.find((plant) => plant.slug === plantSlug) ?? null : null;
    const matchedPlantPreset: PlantPreset | null = plantSlug
      ? matchedPlant
        ? { slug: matchedPlant.slug, title: matchedPlant.title, plantGroup: matchedPlant.group }
        : null
      : plantPreset ?? null;
    setActivePlantPreset(matchedPlantPreset);
    const hasPreset = Boolean(matchedPlantPreset || matchedScape);
    const resolvedInitialPlan = hasPreset
      ? buildInitialPlan(matchedScape, matchedPlantPreset, plants)
      : initialPlan;

    if (stored) {
      if (hasPreset && stored.projects.length < MAX_PROJECTS) {
        const existing = stored.projects.find(
          (project) =>
            project.name === resolvedInitialPlan.settings.name &&
            project.plan.items.length === resolvedInitialPlan.items.length &&
            resolvedInitialPlan.items.every((item) =>
              project.plan.items.some((existingItem) => existingItem.refId === item.refId && existingItem.source === item.source),
            ),
        );
        const project = existing ?? createProject(resolvedInitialPlan);
        const next = existing
          ? { ...stored, activeId: project.id }
          : { ...stored, activeId: project.id, projects: [...stored.projects, project] };
        libraryRef.current = next;
        setLibrary(next);
        setPlan(project.plan);
        if (!existing) writeLibrary(next, storage);
      } else {
        const active = stored.projects.find((project) => project.id === stored.activeId) ?? stored.projects[0];
        if (!active) return;
        libraryRef.current = stored;
        setLibrary(stored);
        setPlan(active.plan);
        if (hasPreset) setNotice("Your saved local layout was restored. Open a new layout to start from the page preset.");
      }
    } else {
      const next = newLibrary(resolvedInitialPlan);
      libraryRef.current = next;
      setLibrary(next);
      setPlan(resolvedInitialPlan);
      writeLibrary(next, storage);
    }
    setHydrated(true);
    // The initial plan and presets are intentionally read once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated || !libraryRef.current) return;
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      const current = libraryRef.current;
      if (!current) return;
      const next = upsertProject(current, plan, current.activeId);
      const saved = writeLibrary(next, storageRef.current);
      libraryRef.current = next;
      setLibrary(next);
      setSaveState(saved ? "saved" : "error");
    }, 450);
    return () => window.clearTimeout(timer);
  }, [plan, hydrated]);

  useEffect(() => {
    if (!projectsOpen) return;
    dialogCloseRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProjectsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projectsOpen]);

  const selected = plan.items.find((item) => item.id === selectedId) ?? null;
  const selectedPlant = selected?.source === "plant" ? plantsById.get(selected.refId) ?? null : null;
  const summary = useMemo(() => compatibilitySummary(plan, plantsById), [plan, plantsById]);
  const warnings = useMemo(() => deriveWarnings(plan, plantsById), [plan, plantsById]);
  const plantGroups = useMemo(() => derivePlantGroups(plan, plantsById), [plan, plantsById]);

  const recipe = recipes.find((entry) => entry.id === plan.settings.recipeId);
  const substrate = useMemo(() => {
    if (!recipe) return null;
    const litres = (plan.settings.widthCm * plan.settings.depthCm * plan.settings.substrateCm) / 1000;
    try {
      return calculateSubstrate(
        litres,
        recipe.components.map((component, index) => ({
          id: `${recipe.id}-${index}`,
          name: component.name,
          parts: component.parts,
        })),
        10,
      );
    } catch {
      return null;
    }
  }, [plan.settings.depthCm, plan.settings.substrateCm, plan.settings.widthCm, recipe]);

  const tankLitres = (plan.settings.widthCm * plan.settings.depthCm * plan.settings.heightCm) / 1000;
  const usableLitres =
    (plan.settings.widthCm * plan.settings.depthCm * (plan.settings.heightCm - plan.settings.substrateCm)) / 1000;

  function bumpHistory() {
    setHistoryVersion((value) => value + 1);
  }

  function pushHistory(snapshot: LayoutPlan) {
    pastRef.current.push(snapshot);
    if (pastRef.current.length > HISTORY_LIMIT) pastRef.current.shift();
    futureRef.current = [];
    bumpHistory();
  }

  function commit(next: LayoutPlan) {
    if (next === planRef.current) return;
    pushHistory(planRef.current);
    planRef.current = next;
    setPlan(next);
  }

  function applyLive(next: LayoutPlan) {
    planRef.current = next;
    setPlan(next);
  }

  function undo() {
    const previous = pastRef.current.pop();
    if (!previous) return;
    futureRef.current.push(planRef.current);
    planRef.current = previous;
    setPlan(previous);
    setSelectedId(null);
    bumpHistory();
  }

  function redo() {
    const next = futureRef.current.pop();
    if (!next) return;
    pastRef.current.push(planRef.current);
    planRef.current = next;
    setPlan(next);
    setSelectedId(null);
    bumpHistory();
  }

  function selectItem(id: string | null, openInspector = true) {
    setSelectedId(id);
    if (id && openInspector) setTab("item");
  }

  function addPlant(plant: PlannerPlant) {
    try {
      const item = createPlantItem(plant, planRef.current);
      const next = addItem(planRef.current, item);
      commit(next);
      selectItem(item.id);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The plant could not be added.");
    }
  }

  function addHardscape(assetId: string) {
    if (planRef.current.items.length >= MAX_ITEMS) {
      setNotice(`A plan can contain at most ${MAX_ITEMS} objects.`);
      return;
    }
    const item = createHardscapeItem(assetId, planRef.current);
    if (!item) return;
    const next = addItem(planRef.current, item);
    commit(next);
    selectItem(item.id);
  }

  function updateSelected(patch: Partial<LayoutItem>) {
    if (!selected) return;
    const merged = { ...selected, ...patch };
    const clamped = clampItemPosition(merged, planRef.current.settings);
    commit(updateItem(planRef.current, selected.id, clamped));
  }

  function rotateSelected(delta: number) {
    if (!selected) return;
    commit(rotateItem(planRef.current, selected.id, delta));
  }

  function rotateItemById(id: string, delta: number) {
    commit(rotateItem(planRef.current, id, delta));
  }

  function scaleSelected(factor: number) {
    if (!selected) return;
    commit(scaleItem(planRef.current, selected.id, factor));
  }

  function scaleItemById(id: string, factor: number) {
    commit(scaleItem(planRef.current, id, factor));
  }

  function duplicateSelected() {
    if (!selected) return;
    const result = duplicateItem(planRef.current, selected.id);
    if (!result.item) {
      setNotice("The layout is full. Remove an object before duplicating.");
      return;
    }
    commit(result.plan);
    selectItem(result.item.id);
  }

  function removeSelected() {
    if (!selected) return;
    commit(removeItem(planRef.current, selected.id));
    setSelectedId(null);
    setTab("add");
  }

  function centerSelected() {
    if (!selected) return;
    updateSelected({ xCm: planRef.current.settings.widthCm / 2, zCm: planRef.current.settings.depthCm / 2 });
  }

  function substrateSelected() {
    if (!selected) return;
    updateSelected({ yCm: planRef.current.settings.substrateCm });
  }

  function applyRecordedSize() {
    if (!selected || !selectedPlant) return;
    if (selectedPlant.spreadCm == null && selectedPlant.heightCm == null) {
      setNotice("This plant record has no mature size to apply.");
      return;
    }
    const spread = selectedPlant.spreadCm ?? selectedPlant.heightCm ?? 20;
    const height = selectedPlant.heightCm ?? spread;
    updateSelected({ widthCm: spread, depthCm: spread, heightCm: height, sizeEstimated: false });
    setNotice("Recorded mature size applied. Check that it fits the enclosure and the real plant.");
  }

  function changeSettings(patch: Partial<LayoutSettings>) {
    commit(updateSettings(planRef.current, patch));
  }

  function applyPreset(slug: string) {
    const preset = presets.find((entry) => entry.slug === slug);
    if (!preset) return;
    commit(
      updateSettings(planRef.current, {
        name: preset.title,
        widthCm: preset.dimensions?.width ?? planRef.current.settings.widthCm,
        depthCm: preset.dimensions?.length ?? planRef.current.settings.depthCm,
        heightCm: preset.dimensions?.height ?? planRef.current.settings.heightCm,
        ecosystem: preset.ecosystem ?? planRef.current.settings.ecosystem,
        recipeId: preset.recipe ?? planRef.current.settings.recipeId,
      }),
    );
    setNotice("Preset dimensions and build details loaded. Existing objects were kept.");
  }

  function fitItems() {
    commit(clampPlanItems(planRef.current));
    setNotice("Objects were moved inside the tank where possible.");
  }

  function clearLayout() {
    if (!window.confirm("Remove every object from this layout?")) return;
    commit({ ...planRef.current, items: [], updatedAt: new Date().toISOString() });
    setSelectedId(null);
    setTab("add");
  }

  function openProject(projectId: string) {
    const current = libraryRef.current;
    const project = current?.projects.find((entry) => entry.id === projectId);
    if (!current || !project) return;
    const next = { ...current, activeId: project.id };
    libraryRef.current = next;
    setLibrary(next);
    planRef.current = project.plan;
    setPlan(project.plan);
    setSelectedId(null);
    setTab("add");
    setProjectsOpen(false);
  }

  function startNewLayout() {
    const current = libraryRef.current;
    if (!current) return;
    if (current.projects.length >= MAX_PROJECTS) {
      setNotice(`You can keep ${MAX_PROJECTS} local layouts. Delete one before creating another.`);
      return;
    }
    const fresh = createEmptyPlan({ ...planRef.current.settings, name: "Untitled scape" });
    const project = createProject(fresh);
    const next = { ...current, activeId: project.id, projects: [...current.projects, project] };
    libraryRef.current = next;
    setLibrary(next);
    planRef.current = fresh;
    setPlan(fresh);
    setSelectedId(null);
    setTab("build");
    setProjectsOpen(false);
    setNotice("New local layout created.");
  }

  function duplicateLayout(projectId: string) {
    const current = libraryRef.current;
    if (!current) return;
    const next = duplicateProject(current, projectId);
    if (next === current) {
      setNotice(`You can keep ${MAX_PROJECTS} local layouts. Delete one before copying another.`);
      return;
    }
    libraryRef.current = next;
    setLibrary(next);
    const active = next.projects.find((project) => project.id === next.activeId);
    if (active) {
      planRef.current = active.plan;
      setPlan(active.plan);
      setSelectedId(null);
      setTab("add");
    }
    setProjectsOpen(false);
    setNotice("Layout duplicated.");
  }

  function removeLayout(projectId: string) {
    const current = libraryRef.current;
    if (!current) return;
    if (!window.confirm("Delete this local layout? This cannot be undone unless you exported it.")) return;
    const next = deleteProject(current, projectId, createEmptyPlan({ ...planRef.current.settings, name: "Untitled scape" }));
    libraryRef.current = next;
    setLibrary(next);
    const active = next.projects.find((project) => project.id === next.activeId) ?? next.projects[0];
    if (!active) return;
    planRef.current = active.plan;
    setPlan(active.plan);
    setSelectedId(null);
    setProjectsOpen(false);
  }

  async function importFile(file: File | null) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setNotice("That file is larger than the 2 MB import limit.");
      return;
    }
    try {
      const imported = parsePlanPayload(await file.text());
      const current = libraryRef.current;
      if (!current) throw new Error("Local storage is not available.");
      if (current.projects.length >= MAX_PROJECTS) {
        throw new Error(`Delete a local layout before importing another (maximum ${MAX_PROJECTS}).`);
      }
      const project = createProject(imported);
      const next = { ...current, activeId: project.id, projects: [...current.projects, project] };
      libraryRef.current = next;
      setLibrary(next);
      planRef.current = imported;
      setPlan(imported);
      setSelectedId(null);
      setTab("build");
      setNotice("Plan imported and saved locally.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The plan could not be imported.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  function printPlan() {
    const opened = openPrintWindow(planRef.current, view, warnings.length);
    if (!opened) setNotice("Allow pop-ups for this site to print the plan.");
  }

  function copyPlanSummary() {
    const text = planToJson(planRef.current);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => setNotice("Plan JSON copied to the clipboard."))
        .catch(() => setNotice("Clipboard access was refused. Use Export JSON instead."));
    } else {
      setNotice("Clipboard access is not available. Use Export JSON instead.");
    }
  }

  const outOfBounds = plan.items.filter((item) => isOutsideTank(item, plan.settings));
  const alertWarnings = warnings.filter((warning) => warning.severity !== "info");
  const activeProject = library?.projects.find((project) => project.id === library.activeId) ?? null;

  return (
    <div className="container-page py-6 md:py-8">
      <div className="rounded-[2px] border border-line bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="layout-name" className="sr-only">
            Scape name
          </label>
          <input
            id="layout-name"
            value={plan.settings.name}
            maxLength={100}
            onChange={(event) => changeSettings({ name: event.target.value })}
            onBlur={() => {
              if (!planRef.current.settings.name.trim()) changeSettings({ name: "Untitled scape" });
            }}
            className="h-10 min-w-[12rem] flex-1 rounded-[2px] border border-line bg-page px-3 font-display text-lg text-ink outline-none focus:border-brand"
          />
          <span
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em]",
              saveState === "error"
                ? "border-[var(--danger)]/30 bg-[var(--danger)]/10 text-[var(--danger)]"
                : saveState === "saving"
                  ? "border-line bg-sunken text-muted"
                  : "border-leaf/25 bg-leaf/10 text-leaf",
            )}
            role="status"
            aria-live="polite"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
            {saveState === "error" ? "Local save unavailable" : saveState === "saving" ? "Saving locally…" : "Saved locally"}
          </span>
          <button
            type="button"
            onClick={() => setProjectsOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-3 text-[0.75rem] font-medium text-ink hover:bg-sunken"
            aria-label={`My layouts (${library?.projects.length ?? 0})`}
          >
            <PlannerIcon name="layers" size={15} /> My layouts
            <span className="rounded-full bg-sunken px-1.5 py-0.5 font-mono text-[0.5625rem]">{library?.projects.length ?? 0}</span>
          </button>
          <button
            type="button"
            onClick={startNewLayout}
            className="inline-flex h-10 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-3 text-[0.75rem] font-medium text-ink hover:bg-sunken"
          >
            <PlannerIcon name="plus" size={15} /> New
          </button>
          <div className="flex items-center gap-1 rounded-[2px] border border-line bg-surface p-1">
            <button type="button" onClick={undo} disabled={pastRef.current.length === 0} aria-label="Undo" className="inline-flex h-8 w-8 items-center justify-center rounded text-ink hover:bg-sunken disabled:opacity-35">
              <PlannerIcon name="undo" size={15} />
            </button>
            <button type="button" onClick={redo} disabled={futureRef.current.length === 0} aria-label="Redo" className="inline-flex h-8 w-8 items-center justify-center rounded text-ink hover:bg-sunken disabled:opacity-35">
              <PlannerIcon name="redo" size={15} />
            </button>
          </div>
          <span className="sr-only">{historyVersion}</span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <button type="button" onClick={() => downloadPlanJson(planRef.current)} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="download" size={14} /> Export JSON
          </button>
          <button type="button" onClick={() => downloadPlanSvg(planRef.current, view, warnings.length)} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="file" size={14} /> Export SVG
          </button>
          <button type="button" onClick={() => importRef.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="upload" size={14} /> Import
          </button>
          <button type="button" onClick={printPlan} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="print" size={14} /> Print
          </button>
          <button type="button" onClick={copyPlanSummary} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="copy" size={14} /> Copy JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label="Import a layout JSON file"
            onChange={(event) => void importFile(event.currentTarget.files?.[0] ?? null)}
          />
          <span className="ml-auto hidden font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted sm:inline">
            {activeProject ? `Draft, ${activeProject.name}` : "Local draft"}
          </span>
        </div>
      </div>

      {notice ? (
        <div className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-w-lg rounded-[2px] border border-line bg-deep px-4 py-3 text-[0.8125rem] text-inverse shadow-lift md:bottom-6" role="status">
          <div className="flex items-start gap-2">
            <PlannerIcon name="check" size={16} className="mt-0.5 shrink-0 text-chlorophyll" />
            <span className="flex-1">{notice}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message" className="text-inverse/60 hover:text-inverse">
              <PlannerIcon name="close" size={14} />
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-line bg-surface px-3 py-2">
            <div className="flex items-center gap-1 rounded-[2px] bg-sunken p-1" role="group" aria-label="Plan view">
              <button type="button" aria-pressed={view === "top"} onClick={() => setView("top")} className={cn("inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-[0.75rem] font-medium", view === "top" ? "bg-brand text-inverse shadow-sm" : "text-muted hover:text-ink")}>
                <PlannerIcon name="grid" size={14} /> Top
              </button>
              <button type="button" aria-pressed={view === "section"} onClick={() => setView("section")} className={cn("inline-flex h-8 items-center gap-1.5 rounded px-2.5 text-[0.75rem] font-medium", view === "section" ? "bg-brand text-inverse shadow-sm" : "text-muted hover:text-ink")}>
                <PlannerIcon name="section" size={14} /> Section
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-[0.6875rem] text-muted">
                <PlannerIcon name="grid" size={13} /> Snap
                <select
                  value={gridStep}
                  onChange={(event) => setGridStep(Number(event.target.value) as PlannerGridStep)}
                  aria-label="Placement snap"
                  className="h-8 rounded-[2px] border border-line bg-surface px-1.5 text-[0.6875rem] text-ink outline-none focus:border-brand"
                >
                  <option value={1}>1 cm</option>
                  <option value={5}>5 cm</option>
                  <option value={0}>Free</option>
                </select>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-[0.6875rem] text-muted">
                <input type="checkbox" checked={showLabels} onChange={(event) => setShowLabels(event.target.checked)} className="h-3.5 w-3.5 accent-[var(--brand)]" />
                Labels
              </label>
              {outOfBounds.length > 0 ? (
                <button type="button" onClick={fitItems} className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[var(--danger)]/35 bg-[var(--danger)]/7 px-2 text-[0.6875rem] font-medium text-[var(--danger)] hover:bg-[var(--danger)]/12">
                  <PlannerIcon name="center" size={13} /> Fit {outOfBounds.length}
                </button>
              ) : null}
            </div>
          </div>

          <div data-view={view}>
            <LayoutCanvas
              plan={plan}
              plantsById={plantsById}
              selectedId={selectedId}
              view={view}
              gridStep={gridStep}
              showLabels={showLabels}
              warnings={warnings}
              onSelect={(id) => selectItem(id)}
              onMove={(id, patch) => applyLive(updateItem(planRef.current, id, patch))}
              onNudge={(id, patch) => commit(updateItem(planRef.current, id, patch))}
              onDragStart={() => {
                dragStartRef.current = planRef.current;
              }}
              onDragEnd={() => {
                if (dragStartRef.current && dragStartRef.current !== planRef.current) pushHistory(dragStartRef.current);
                dragStartRef.current = null;
              }}
              onRotate={rotateItemById}
              onScale={scaleItemById}
              onRemove={removeSelected}
            />
          </div>

          <div className="mt-3 rounded-[2px] border border-line bg-sunken/40 px-3 py-2 text-[0.6875rem] leading-relaxed text-muted">
            <strong className="text-ink">Drag</strong> an object to move it. In section view, vertical drag changes its
            height. <strong className="text-ink">Arrow keys</strong> nudge by 1 cm (Shift: 5 cm).{" "}
            <strong className="text-ink">R</strong> rotates, <strong className="text-ink">+ / −</strong> scales,{" "}
            <strong className="text-ink">Delete</strong> removes. Sizes are planning volumes, not photographs.
          </div>
        </div>

        <aside className="min-w-0">
          <div className="rounded-[2px] border border-line bg-surface lg:sticky lg:top-[5.5rem] lg:max-h-[calc(100vh-7rem)] lg:overflow-hidden">
            <div className="flex items-center gap-1 border-b border-line p-2" role="tablist" aria-label="Planner panel">
              {(
                [
                  ["add", "Add"],
                  ["item", "Item"],
                  ["build", "Build"],
                  ["check", "Check"],
                ] as [PlannerTab, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                  className={cn(
                    "relative inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-[2px] text-[0.6875rem] font-medium transition-colors",
                    tab === value ? "bg-sunken text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {label}
                  {value === "check" && alertWarnings.length > 0 ? (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 font-mono text-[0.5rem] text-white">
                      {alertWarnings.length}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <div className="p-3 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
              {tab === "add" ? (
                <PlannerCatalog
                  plants={plants}
                  onAddPlant={addPlant}
                  onAddHardscape={addHardscape}
                  itemCount={plan.items.length}
                  presetGroup={activePlantPreset?.plantGroup}
                />
              ) : null}
              {tab === "item" ? (
                <PlannerInspector
                  plan={plan}
                  item={selected}
                  plant={selectedPlant}
                  warnings={warnings}
                  summary={summary}
                  onUpdate={updateSelected}
                  onRotate={rotateSelected}
                  onScale={scaleSelected}
                  onDuplicate={duplicateSelected}
                  onRemove={removeSelected}
                  onCenter={centerSelected}
                  onSubstrate={substrateSelected}
                  onUseRecordedSize={applyRecordedSize}
                />
              ) : null}
              {tab === "build" ? (
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Build details</p>
                    <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">
                      These values drive the grid, volume and warnings. They stay with the exported plan.
                    </p>
                  </div>

                  {presets.length > 0 ? (
                    <label className="block">
                      <span className="block text-[0.75rem] font-medium text-ink">Start from a scape</span>
                      <select
                        value=""
                        onChange={(event) => {
                          applyPreset(event.target.value);
                          event.currentTarget.value = "";
                        }}
                        className="mt-1.5 h-10 w-full rounded-[2px] border border-line bg-surface px-2 text-[0.8125rem] text-ink outline-none focus:border-brand"
                      >
                        <option value="">Choose a published scape preset…</option>
                        {presets.map((preset) => (
                          <option key={preset.slug} value={preset.slug}>
                            {preset.title}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}

                  <div className="grid grid-cols-3 gap-2">
                    <SettingNumber id="tank-width" label="Width" value={plan.settings.widthCm} min={MIN_TANK_CM} max={MAX_TANK_CM} onChange={(value) => changeSettings({ widthCm: value })} />
                    <SettingNumber id="tank-depth" label="Depth" value={plan.settings.depthCm} min={MIN_TANK_CM} max={MAX_TANK_CM} onChange={(value) => changeSettings({ depthCm: value })} />
                    <SettingNumber id="tank-height" label="Height" value={plan.settings.heightCm} min={MIN_TANK_CM} max={MAX_TANK_CM} onChange={(value) => changeSettings({ heightCm: value })} />
                  </div>
                  <SettingNumber id="tank-substrate" label="Substrate depth" value={plan.settings.substrateCm} min={1} max={Math.min(40, plan.settings.heightCm - 1)} onChange={(value) => changeSettings({ substrateCm: value })} />

                  <Field label="Ecosystem" htmlFor="build-ecosystem">
                    <SelectInput
                      id="build-ecosystem"
                      value={plan.settings.ecosystem}
                      onChange={(value) => changeSettings({ ecosystem: value })}
                      options={ECOSYSTEM_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                    />
                  </Field>
                  <Field label="Substrate recipe" htmlFor="build-recipe">
                    <SelectInput
                      id="build-recipe"
                      value={plan.settings.recipeId}
                      onChange={(value) => changeSettings({ recipeId: value })}
                      options={[
                        { value: "", label: "No recipe selected" },
                        ...recipes.map((entry) => ({ value: entry.id, label: entry.title })),
                      ]}
                    />
                  </Field>
                  <Field label="Hardscape style" htmlFor="build-hardscape">
                    <SelectInput
                      id="build-hardscape"
                      value={plan.settings.hardscape}
                      onChange={(value) => changeSettings({ hardscape: value })}
                      options={HARDSCAPE_STYLE_OPTIONS.map((option) => ({ value: option, label: option }))}
                    />
                  </Field>
                  <Field label="Lighting" htmlFor="build-lighting">
                    <SelectInput
                      id="build-lighting"
                      value={plan.settings.lighting}
                      onChange={(value) => changeSettings({ lighting: value })}
                      options={LIGHTING_OPTIONS.map((option) => ({ value: option, label: option }))}
                    />
                  </Field>

                  <div className="rounded-[2px] border border-line bg-sunken/35 p-3">
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Selected plant groups</p>
                    <p className="mt-1 text-[0.75rem] leading-relaxed text-ink">
                      {plantGroups.length > 0 ? plantGroups.join(", ") : "No plants yet."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={fitItems} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-3 text-[0.75rem] text-ink hover:bg-sunken">
                      <PlannerIcon name="center" size={14} /> Fit objects
                    </button>
                    <button type="button" onClick={clearLayout} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[var(--danger)]/30 bg-[var(--danger)]/7 px-3 text-[0.75rem] text-[var(--danger)] hover:bg-[var(--danger)]/12">
                      <PlannerIcon name="trash" size={14} /> Clear layout
                    </button>
                  </div>

                  <div className="border-t border-line pt-3">
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Volumes</p>
                    <dl className="mt-2 space-y-1.5 text-[0.75rem]">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Tank volume</dt>
                        <dd className="text-ink">{formatLitres(tankLitres)}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Usable volume above substrate</dt>
                        <dd className="text-ink">{formatLitres(usableLitres)}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Substrate volume</dt>
                        <dd className="text-ink">{formatLitres((plan.settings.widthCm * plan.settings.depthCm * plan.settings.substrateCm) / 1000)}</dd>
                      </div>
                    </dl>
                    {substrate ? (
                      <div className="mt-3">
                        <p className="text-[0.6875rem] font-medium text-ink">Substrate quantities, 10% waste</p>
                        <ul className="mt-1 divide-y divide-line rounded-[2px] border border-line bg-surface">
                          {substrate.lines.map((line) => (
                            <li key={line.id} className="flex justify-between gap-3 px-2.5 py-1.5 text-[0.6875rem]">
                              <span className="text-ink">{line.name}</span>
                              <span className="shrink-0 text-ink">{formatLitres(line.litres)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="mt-2 text-[0.6875rem] leading-relaxed text-muted">
                        Choose a substrate recipe to see component quantities.
                      </p>
                    )}
                    <p className="mt-2 text-[0.625rem] leading-relaxed text-muted">
                      Substrate is calculated from the full footprint. Hardscape displacement is not subtracted, so
                      treat it as an upper estimate.
                    </p>
                  </div>
                </div>
              ) : null}
              {tab === "check" ? (
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Plan check</p>
                    <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">
                      Spatial notes are geometric. They do not replace species research, climate measurement or a
                      structural check.
                    </p>
                  </div>

                  <div className="rounded-[2px] border border-line bg-sunken/35 p-3">
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Compatibility snapshot</p>
                    <dl className="mt-2 space-y-1.5 text-[0.75rem]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Plants</dt>
                        <dd className="text-ink">{summary.plantCount}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Light range</dt>
                        <dd className="text-right text-ink">{summary.light ? `${summary.light.minLabel} – ${summary.light.maxLabel}` : "No records"}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Humidity range</dt>
                        <dd className="text-right text-ink">{summary.humidity ? `${summary.humidity.minLabel} – ${summary.humidity.maxLabel}` : "No records"}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Temperature overlap</dt>
                        <dd className="text-right text-ink">
                          {summary.temperature
                            ? summary.temperature.minC <= summary.temperature.maxC + 1
                              ? `${summary.temperature.minC}–${summary.temperature.maxC} °C`
                              : "No overlap"
                            : "No records"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Plant cover</dt>
                        <dd className="text-right text-ink">{Math.round(summary.coverage * 100)}% (overlaps counted)</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Pet-safe / toxic</dt>
                        <dd className="text-right text-ink">{summary.petSafe} / {summary.toxic}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Estimated sizes</dt>
                        <dd className="text-right text-ink">{summary.estimated}</dd>
                      </div>
                    </dl>
                  </div>

                  {alertWarnings.length === 0 ? (
                    <div className="rounded-[2px] border border-leaf/25 bg-leaf/8 p-3 text-[0.75rem] leading-relaxed text-ink">
                      <p className="flex items-center gap-1.5 font-medium"><PlannerIcon name="check" size={15} className="text-leaf" /> No blocking spatial conflicts detected</p>
                      <p className="mt-1 text-muted">Still check climate, substrate chemistry, drainage, access and the real dimensions of every object.</p>
                    </div>
                  ) : null}

                  {warnings.length > 0 ? (
                    <ul className="space-y-2">
                      {warnings.map((warning) => (
                        <li key={warning.id} className="rounded-[2px] border border-line bg-surface p-2.5">
                          <div className="flex items-start gap-2">
                            <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", warning.severity === "danger" ? "bg-[var(--danger)]" : warning.severity === "warning" ? "bg-[var(--warning)]" : "bg-leaf")} />
                            <div className="min-w-0 flex-1">
                              <p className="text-[0.75rem] leading-relaxed text-ink">{warning.message}</p>
                              {warning.itemIds.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedId(warning.itemIds[0]!);
                                    setTab("item");
                                  }}
                                  className="mt-1 text-[0.625rem] font-medium text-ink link-underline"
                                >
                                  Select object
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {plan.items.some((item) => item.source === "plant") ? (
                    <div>
                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Plant list</p>
                      <ul className="mt-2 divide-y divide-line rounded-[2px] border border-line bg-surface">
                        {groupItems(plan.items)
                          .filter((entry) => entry.source === "plant")
                          .map((entry) => {
                            const plant = plantsById.get(entry.refId);
                            return (
                              <li key={entry.refId} className="flex items-start justify-between gap-3 px-2.5 py-2 text-[0.75rem]">
                                <div className="min-w-0">
                                  {plant ? (
                                    <Link href={`/plants/${plant.slug}`} className="font-medium text-ink link-underline">{plant.title}</Link>
                                  ) : (
                                    <span className="text-ink">{entry.name}</span>
                                  )}
                                  <p className="mt-0.5 text-[0.625rem] text-muted">{entry.name}, {entry.mixedSize ? "multiple sizes" : `${entry.widthCm} × ${entry.depthCm} × ${entry.heightCm} cm`}{entry.sizeEstimated ? ", estimated" : ""}</p>
                                </div>
                                <span className="shrink-0 rounded-full bg-sunken px-2 py-0.5 font-mono text-[0.5625rem] text-ink">×{entry.count}</span>
                              </li>
                            );
                          })}
                      </ul>
                    </div>
                  ) : null}

                  <div className="rounded-[2px] border border-line bg-page p-3 text-[0.6875rem] leading-relaxed text-muted">
                    <p className="font-medium text-ink">What this check does not do</p>
                    <p className="mt-1">It does not simulate temperature, humidity, airflow, UV, substrate chemistry, load-bearing or animal welfare. It does not prove a plant will thrive. Confirm every species record and measure the real materials before buying.</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      {projectsOpen ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-deep/45 p-3 sm:items-center" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProjectsOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="projects-title" className="w-full max-w-2xl overflow-hidden rounded-[2px] border border-line bg-surface shadow-lift">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div>
                <h2 id="projects-title" className="font-display text-xl text-ink">My layouts</h2>
                <p className="mt-0.5 text-[0.6875rem] text-muted">Saved in this browser, {library?.projects.length ?? 0}/{MAX_PROJECTS}</p>
              </div>
              <button ref={dialogCloseRef} type="button" onClick={() => setProjectsOpen(false)} aria-label="Close layouts" className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-line bg-surface text-ink hover:bg-sunken">
                <PlannerIcon name="close" size={16} />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-3">
              {library?.projects.map((project) => (
                <div key={project.id} className={cn("mb-2 flex flex-wrap items-center gap-2 rounded-[2px] border p-3", project.id === library.activeId ? "border-leaf/45 bg-leaf/6" : "border-line bg-surface")}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[1rem] text-ink">{project.name}</p>
                    <p className="mt-0.5 text-[0.625rem] text-muted">
                      {project.plan.settings.widthCm} × {project.plan.settings.depthCm} × {project.plan.settings.heightCm} cm ,{" "}
                      {project.plan.items.length} objects, updated {new Date(project.updatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => openProject(project.id)} className="inline-flex h-8 items-center rounded-[2px] border border-line bg-surface px-2.5 text-[0.6875rem] text-ink hover:bg-sunken">
                      Open
                    </button>
                    <button type="button" onClick={() => duplicateLayout(project.id)} className="inline-flex h-8 items-center rounded-[2px] border border-line bg-surface px-2.5 text-[0.6875rem] text-ink hover:bg-sunken">
                      Copy
                    </button>
                    <button type="button" onClick={() => removeLayout(project.id)} disabled={library.projects.length <= 1} className="inline-flex h-8 items-center rounded-[2px] border border-[var(--danger)]/25 bg-[var(--danger)]/7 px-2.5 text-[0.6875rem] text-[var(--danger)] hover:bg-[var(--danger)]/12 disabled:cursor-not-allowed disabled:opacity-40">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
              <p className="text-[0.625rem] leading-relaxed text-muted">Export important layouts as JSON. Clearing browser storage removes local drafts.</p>
              <button type="button" onClick={startNewLayout} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[2px] bg-brand px-3 text-[0.75rem] font-medium text-inverse hover:bg-deep">
                <PlannerIcon name="plus" size={14} /> New layout
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function groupItems(items: LayoutItem[]) {
  const map = new Map<
    string,
    {
      refId: string;
      name: string;
      source: LayoutItem["source"];
      count: number;
      widthCm: number;
      depthCm: number;
      heightCm: number;
      sizeEstimated: boolean;
      mixedSize: boolean;
    }
  >();
  for (const item of items) {
    const current = map.get(`${item.source}:${item.refId}`);
    if (current) {
      current.count += 1;
      if (current.widthCm !== item.widthCm || current.depthCm !== item.depthCm || current.heightCm !== item.heightCm) {
        current.mixedSize = true;
      }
    } else {
      map.set(`${item.source}:${item.refId}`, {
        refId: item.refId,
        name: item.name,
        source: item.source,
        count: 1,
        widthCm: item.widthCm,
        depthCm: item.depthCm,
        heightCm: item.heightCm,
        sizeEstimated: Boolean(item.sizeEstimated),
        mixedSize: false,
      });
    }
  }
  return [...map.values()];
}
