"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  planRoom,
  type Aesthetic,
  type MaintenanceTime,
  type NaturalLight,
  type RoomHumidity,
  type RoomType,
} from "@/features/tools/lib/room-planner";
import {
  Field,
  NumberInput,
  ResetButton,
  ResultList,
  ResultNote,
  SegmentedControl,
  SelectInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";

const DEFAULTS = {
  roomType: "living-room" as RoomType,
  surface: "Shelf",
  width: "90",
  depth: "30",
  naturalLight: "medium" as NaturalLight,
  temperature: "21",
  humidity: "normal" as RoomHumidity,
  maintenanceTime: "medium" as MaintenanceTime,
  aesthetic: "naturalistic" as Aesthetic,
};

export function RoomPlanner() {
  const [form, setForm] = useState(DEFAULTS);

  const widthCm = Number(form.width);
  const depthCm = Number(form.depth);
  const temperatureC = Number(form.temperature);

  const result = useMemo(
    () =>
      Number.isFinite(widthCm) && widthCm > 0 && Number.isFinite(depthCm) && depthCm > 0
        ? planRoom({
            roomType: form.roomType,
            surface: form.surface,
            widthCm,
            depthCm,
            naturalLight: form.naturalLight,
            temperatureC: Number.isFinite(temperatureC) ? temperatureC : 21,
            humidity: form.humidity,
            maintenanceTime: form.maintenanceTime,
            aesthetic: form.aesthetic,
          })
        : null,
    [form, widthCm, depthCm, temperatureC],
  );

  return (
    <ToolShell
      title="Describe the room"
      intro="Use the space you actually have. The planner favours ecosystems that fit the light, humidity and time available."
      form={
        <>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Room type" htmlFor="roomType">
              <SelectInput
                id="roomType"
                value={form.roomType}
                onChange={(value) => setForm((current) => ({ ...current, roomType: value }))}
                options={[
                  { value: "living-room", label: "Living room" },
                  { value: "bedroom", label: "Bedroom" },
                  { value: "home-office", label: "Home office" },
                  { value: "kitchen", label: "Kitchen" },
                  { value: "bathroom", label: "Bathroom" },
                  { value: "hallway", label: "Hallway" },
                ]}
              />
            </Field>
            <Field label="Surface" htmlFor="surface">
              <SelectInput
                id="surface"
                value={form.surface}
                onChange={(value) => setForm((current) => ({ ...current, surface: value }))}
                options={[
                  { value: "Desk", label: "Desk" },
                  { value: "Shelf", label: "Shelf" },
                  { value: "Side table", label: "Side table" },
                  { value: "Console", label: "Console" },
                  { value: "Windowsill", label: "Windowsill" },
                  { value: "Floor", label: "Floor" },
                ]}
              />
            </Field>
            <Field label="Available width" htmlFor="width">
              <NumberInput
                id="width"
                value={form.width}
                onChange={(value) => setForm((current) => ({ ...current, width: value }))}
                min={5}
                suffix="cm"
              />
            </Field>
            <Field label="Available depth" htmlFor="depth">
              <NumberInput
                id="depth"
                value={form.depth}
                onChange={(value) => setForm((current) => ({ ...current, depth: value }))}
                min={5}
                suffix="cm"
              />
            </Field>
            <Field label="Natural light" htmlFor="naturalLight">
              <SelectInput
                id="naturalLight"
                value={form.naturalLight}
                onChange={(value) => setForm((current) => ({ ...current, naturalLight: value }))}
                options={[
                  { value: "bright", label: "Bright, direct sun" },
                  { value: "medium", label: "Bright, indirect" },
                  { value: "low", label: "Low" },
                  { value: "none", label: "Very little / none" },
                ]}
              />
            </Field>
            <Field label="Room temperature" htmlFor="temperature">
              <NumberInput
                id="temperature"
                value={form.temperature}
                onChange={(value) => setForm((current) => ({ ...current, temperature: value }))}
                min={5}
                max={40}
                suffix="°C"
              />
            </Field>
          </div>

          <SegmentedControl
            legend="Room humidity"
            value={form.humidity}
            onChange={(value) => setForm((current) => ({ ...current, humidity: value }))}
            options={[
              { value: "dry", label: "Dry" },
              { value: "normal", label: "Normal" },
              { value: "humid", label: "Humid" },
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Time available" htmlFor="maintenanceTime">
              <SelectInput
                id="maintenanceTime"
                value={form.maintenanceTime}
                onChange={(value) => setForm((current) => ({ ...current, maintenanceTime: value }))}
                options={[
                  { value: "low", label: "Very little" },
                  { value: "medium", label: "A little each week" },
                  { value: "high", label: "Happy to tinker" },
                ]}
              />
            </Field>
            <Field label="Preferred look" htmlFor="aesthetic">
              <SelectInput
                id="aesthetic"
                value={form.aesthetic}
                onChange={(value) => setForm((current) => ({ ...current, aesthetic: value }))}
                options={[
                  { value: "forest", label: "Forest floor" },
                  { value: "minimalist", label: "Minimalist" },
                  { value: "tropical", label: "Tropical" },
                  { value: "naturalistic", label: "Naturalistic" },
                  { value: "mossy", label: "Moss-led" },
                  { value: "water-inspired", label: "Water-inspired" },
                ]}
              />
            </Field>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">Suggestions, not an environmental guarantee.</p>
            <ResetButton onClick={() => setForm(DEFAULTS)} />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Suggested formats</p>
              <ol className="mt-2 space-y-2">
                {result.recommendations.map((recommendation, index) => (
                  <li key={recommendation.key} className="rounded-[2px] border border-line bg-surface px-3.5 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg text-ink">
                        {index + 1}. {recommendation.title}
                      </span>
                      <Link href={recommendation.href} className="shrink-0 text-[0.75rem] font-medium text-ink">
                        View
                      </Link>
                    </div>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{recommendation.why}</p>
                    <p className="mt-1 text-[0.6875rem] text-ink/80">
                      Plant groups: {recommendation.plantGroups.join(", ")}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2 rounded-[2px] border border-line bg-surface px-4 py-3">
              <p className="text-[0.8125rem] text-ink">
                <span className="font-medium">Display:</span> {result.displayType}
              </p>
              <p className="text-[0.8125rem] text-ink">
                <span className="font-medium">Lighting:</span> {result.lightingAdvice}
              </p>
              <p className="text-[0.8125rem] text-ink">
                <span className="font-medium">Maintenance:</span> {result.maintenanceProfile}
              </p>
            </div>

            <ResultList title="Things to watch" items={result.notes} />
            <ResultNote>{result.confidenceNote}</ResultNote>

            <ToolMethod>
              <p>
                The planner compares natural light, room humidity, temperature, surface size and the maintenance time
                you can offer against the general requirements of each ecosystem type. It deliberately favours a safe
                fit over an ambitious one.
              </p>
              <p className="mt-2">
                Worked example: a dim living room with 50 cm of surface and limited maintenance time favours a
                low-light mossarium with a small LED over a paludarium. Limits: it uses rules of thumb for light,
                surface and upkeep, not room measurements; check temperature, humidity and weight where the container
                will stand.
              </p>
            </ToolMethod>
          </div>
        ) : (
          <ResultNote tone="danger">Enter a surface width and depth greater than zero.</ResultNote>
        )
      }
    />
  );
}
