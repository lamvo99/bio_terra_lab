"use client";

import { useRef } from "react";
import { PlannerIcon, type IconName } from "@/features/scapes/components/icons";
import {
  clampItemPosition,
  formatMeasurement,
  isOutsideTank,
  snapValue,
} from "@/features/scapes/lib/geometry";
import type {
  LayoutItem,
  LayoutPlan,
  LayoutWarning,
  PlannerGridStep,
  PlannerPlant,
  PlannerView,
} from "@/features/scapes/types";
import { cn } from "@/lib/utils";

interface LayoutCanvasProps {
  plan: LayoutPlan;
  plantsById: Map<string, PlannerPlant>;
  selectedId: string | null;
  view: PlannerView;
  gridStep: PlannerGridStep;
  showLabels: boolean;
  warnings: LayoutWarning[];
  onSelect: (id: string | null) => void;
  onMove: (id: string, patch: Pick<LayoutItem, "xCm" | "zCm" | "yCm">) => void;
  onNudge: (id: string, patch: Pick<LayoutItem, "xCm" | "zCm" | "yCm">) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onRotate: (id: string, delta: number) => void;
  onScale: (id: string, factor: number) => void;
  onRemove: (id: string) => void;
}

function shapeIcon(item: LayoutItem): IconName {
  if (item.source === "plant") return "leaf";
  if (item.refId === "branch") return "wood";
  if (item.refId === "driftwood") return "wood";
  if (item.refId === "bamboo") return "bamboo";
  if (item.refId === "cork-tube") return "tube";
  if (item.refId === "cork-hide") return "hide";
  if (item.refId === "water-bowl") return "bowl";
  return "rock";
}

export function LayoutCanvas({
  plan,
  plantsById,
  selectedId,
  view,
  gridStep,
  showLabels,
  warnings,
  onSelect,
  onMove,
  onNudge,
  onDragStart,
  onDragEnd,
  onRotate,
  onScale,
  onRemove,
}: LayoutCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startXCm: number;
    startZCm: number;
    startYCm: number;
    moved: boolean;
  } | null>(null);

  const warningIds = new Set(
    warnings
      .filter((warning) => warning.severity !== "info")
      .flatMap((warning) => warning.itemIds),
  );
  const { settings } = plan;
  const viewWidth = view === "top" ? settings.widthCm : settings.widthCm;
  const viewHeight = view === "top" ? settings.depthCm : settings.heightCm;
  const gridSizeX = gridStep > 0 ? (gridStep / viewWidth) * 100 : 0;
  const gridSizeY = gridStep > 0 ? (gridStep / viewHeight) * 100 : 0;

  function beginDrag(event: React.PointerEvent<HTMLButtonElement>, item: LayoutItem) {
    if (event.button !== 0 || item.locked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    event.stopPropagation();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: item.id,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startXCm: item.xCm,
      startZCm: item.zCm,
      startYCm: item.yCm,
      moved: false,
    };
    onSelect(item.id);
    onDragStart();
  }

  function moveDrag(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || !canvas || drag.pointerId !== event.pointerId) return;
    const item = plan.items.find((entry) => entry.id === drag.id);
    if (!item) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true;
    if (!drag.moved) return;
    event.preventDefault();

    const step = gridStep;
    let xCm = drag.startXCm + (dx / rect.width) * settings.widthCm;
    let zCm = drag.startZCm;
    let yCm = drag.startYCm;
    if (view === "top") {
      zCm += (dy / rect.height) * settings.depthCm;
    } else {
      yCm = drag.startYCm - (dy / rect.height) * settings.heightCm;
    }
    xCm = snapValue(xCm, step);
    zCm = snapValue(zCm, step);
    yCm = snapValue(yCm, step);
    const next = clampItemPosition({ ...item, xCm, zCm, yCm }, settings);
    onMove(item.id, { xCm: next.xCm, zCm: next.zCm, yCm: next.yCm });
  }

  function endDrag(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) onDragEnd();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, item: LayoutItem) {
    const step = event.shiftKey ? 5 : gridStep || 1;
    let handled = true;
    let next = { ...item };
    switch (event.key) {
      case "ArrowLeft":
        next.xCm -= step;
        break;
      case "ArrowRight":
        next.xCm += step;
        break;
      case "ArrowUp":
        if (view === "top") next.zCm -= step;
        else next.yCm += step;
        break;
      case "ArrowDown":
        if (view === "top") next.zCm += step;
        else next.yCm -= step;
        break;
      case "r":
      case "R":
        onRotate(item.id, event.shiftKey ? -15 : 15);
        event.preventDefault();
        return;
      case "+":
      case "=":
        onScale(item.id, 1.1);
        event.preventDefault();
        return;
      case "-":
      case "_":
        onScale(item.id, 0.9);
        event.preventDefault();
        return;
      case "Delete":
      case "Backspace":
        onRemove(item.id);
        event.preventDefault();
        return;
      case "Escape":
        onSelect(null);
        event.preventDefault();
        return;
      default:
        handled = false;
    }
    if (!handled) return;
    event.preventDefault();
    next = clampItemPosition(next, settings);
    onNudge(item.id, { xCm: next.xCm, zCm: next.zCm, yCm: next.yCm });
  }

  return (
    <div className="w-full">
      <div
        ref={canvasRef}
        className={cn(
          "relative mx-auto w-full max-w-[62rem] overflow-hidden rounded-xl border border-line bg-surface shadow-soft",
          view === "section" && "max-w-[46rem]",
        )}
        style={{
          aspectRatio: `${viewWidth} / ${viewHeight}`,
          width: `min(100%, calc(70vh * ${viewWidth / viewHeight}))`,
        }}
        role="group"
        aria-label={`${plan.settings.name}: ${view === "top" ? "top view" : "front section"}`}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onSelect(null);
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={
            gridStep > 0
              ? {
                  backgroundImage:
                    "linear-gradient(to right, color-mix(in oklab, var(--line) 70%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--line) 70%, transparent) 1px, transparent 1px)",
                  backgroundSize: `${gridSizeX}% ${gridSizeY}%`,
                }
              : undefined
          }
        />

        {view === "section" ? (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-warm/35 bg-[color-mix(in_oklab,var(--warm)_22%,var(--surface))]"
            style={{ height: `${(settings.substrateCm / settings.heightCm) * 100}%` }}
          >
            <span className="absolute left-2 top-1 font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink/70">
              Substrate · {settings.substrateCm} cm
            </span>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 top-1 flex justify-center">
          <span className="rounded-full bg-surface/85 px-2 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
            {view === "top" ? "Back" : "Tank top"}
          </span>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-1 flex justify-center">
          <span className="rounded-full bg-surface/85 px-2 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
            {view === "top" ? "Front" : "Tank floor"}
          </span>
        </div>

        {plan.items.map((item) => {
          const plant = item.source === "plant" ? plantsById.get(item.refId) : null;
          const isSelected = item.id === selectedId;
          const hasWarning = warningIds.has(item.id);
          const outside = isOutsideTank(item, settings);
          const style =
            view === "top"
              ? {
                  left: `${(item.xCm / settings.widthCm) * 100}%`,
                  top: `${(item.zCm / settings.depthCm) * 100}%`,
                  width: `${(item.widthCm / settings.widthCm) * 100}%`,
                  height: `${(item.depthCm / settings.depthCm) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                }
              : {
                  left: `${(item.xCm / settings.widthCm) * 100}%`,
                  bottom: `${(item.yCm / settings.heightCm) * 100}%`,
                  width: `${(item.widthCm / settings.widthCm) * 100}%`,
                  height: `${(item.heightCm / settings.heightCm) * 100}%`,
                  transform: "translateX(-50%)",
                };

          return (
            <button
              key={item.id}
              type="button"
              data-testid={`layout-item-${item.id}`}
              data-item-id={item.id}
              data-kind={item.source}
              aria-label={`${item.name}, ${formatMeasurement(item.widthCm)} by ${formatMeasurement(item.depthCm)} by ${formatMeasurement(item.heightCm)} centimetres${plant ? `, ${plant.scientificName}` : ""}`}
              aria-pressed={isSelected}
              title={`${item.name} — ${formatMeasurement(item.widthCm)} × ${formatMeasurement(item.depthCm)} × ${formatMeasurement(item.heightCm)} cm`}
              style={style}
              className={cn(
                "planner-item absolute touch-none select-none overflow-hidden rounded-[4px] border text-left shadow-sm outline-none transition-[box-shadow,border-color] focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-1",
                item.source === "plant"
                  ? "border-leaf/55 bg-[color-mix(in_oklab,var(--leaf)_18%,var(--surface))] text-ink"
                  : "border-warm/55 bg-[color-mix(in_oklab,var(--warm)_18%,var(--surface))] text-ink",
                isSelected && "z-20 border-ink ring-2 ring-ink/30",
                hasWarning && "border-dashed border-[var(--danger)]",
                outside && "opacity-80",
                item.locked && "cursor-not-allowed",
              )}
              onPointerDown={(event) => beginDrag(event, item)}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={(event) => handleKeyDown(event, item)}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(item.id);
              }}
            >
              <span className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-0.5 p-0.5">
                <PlannerIcon name={shapeIcon(item)} size={12} className="shrink-0 opacity-75" />
                {showLabels ? (
                  <span className="max-w-full truncate text-[0.5rem] font-medium leading-none">{item.name}</span>
                ) : null}
              </span>
              {hasWarning ? (
                <span className="pointer-events-none absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--danger)]" />
              ) : null}
            </button>
          );
        })}

        {plan.items.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-xs rounded-lg border border-dashed border-line bg-surface/90 px-4 py-3 text-center backdrop-blur-sm">
              <p className="font-display text-lg text-ink">An empty tank.</p>
              <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">
                Add a plant or hardscape from the catalog, then drag it into place.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mx-auto mt-2 flex max-w-[62rem] flex-wrap items-center justify-between gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted">
        <span>1 unit = 1 cm · {view === "top" ? "floor plan" : "front section"}</span>
        <span>
          {plan.items.length} object{plan.items.length === 1 ? "" : "s"} · {warnings.length} plan note
          {warnings.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}
