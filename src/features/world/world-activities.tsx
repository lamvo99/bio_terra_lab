"use client";

import { useMemo, useState } from "react";
import type { WorldBiomeId, WorldCatalog } from "@/types/world";
import { biomeMeta } from "@/content/world/taxonomy";
import { formatCoordinates } from "@/lib/world/geo";
import { cn } from "@/lib/utils";
import { Badge, Button } from "@/components/ui/primitives";

interface QuizQuestion {
  slug: string;
  name: string;
  clue: string;
  correctBiome: WorldBiomeId;
  options: WorldBiomeId[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    slug: "amazon-rainforest",
    name: "Amazon Rainforest",
    clue: "Equatorial South America, multi-layered evergreen forest, seasonal flooded forest and extraordinary species richness.",
    correctBiome: "tropical-rainforest",
    options: ["tropical-rainforest", "temperate-forest", "desert", "alpine"],
  },
  {
    slug: "sahara-desert",
    name: "Sahara Desert",
    clue: "Northern Africa, hyper-arid core, dune seas, rocky hamadas and oases, with rainfall under 100 mm per year across much of the centre.",
    correctBiome: "desert",
    options: ["desert", "arctic-polar", "mangrove", "wetland"],
  },
  {
    slug: "svalbard",
    name: "Svalbard",
    clue: "High-Arctic archipelago with glaciers, permafrost, polar desert and treeless tundra around 78°N.",
    correctBiome: "arctic-polar",
    options: ["arctic-polar", "alpine", "temperate-forest", "coral-reef"],
  },
  {
    slug: "monteverde-cloud-forest",
    name: "Monteverde Cloud Forest",
    clue: "Costa Rican mountain slopes where trade winds cool into persistent cloud, cloaking oak branches in epiphytes and moss.",
    correctBiome: "cloud-forest",
    options: ["cloud-forest", "tropical-rainforest", "wetland", "mangrove"],
  },
  {
    slug: "sundarbans",
    name: "Sundarbans",
    clue: "Ganges–Brahmaputra–Meghna delta, tidal creeks, breathing roots and salt-tolerant trees — the only mangrove forest with tigers.",
    correctBiome: "mangrove",
    options: ["mangrove", "coral-reef", "cloud-forest", "desert"],
  },
  {
    slug: "great-barrier-reef",
    name: "Great Barrier Reef",
    clue: "Warm, shallow tropical marine waters off Queensland, built by corals hosting symbiotic algae and sheltering reef fish.",
    correctBiome: "coral-reef",
    options: ["coral-reef", "mangrove", "alpine", "arctic-polar"],
  },
];

function BiomeQuiz({ catalog }: { catalog: WorldCatalog }) {
  const questions = useMemo(
    () =>
      QUIZ_QUESTIONS.flatMap((question) => {
        const region = catalog.regions.find((entry) => entry.slug === question.slug);
        return region ? [{ ...question, name: region.name }] : [];
      }),
    [catalog],
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<WorldBiomeId | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) return null;
  const question = questions[index]!;
  const answered = selected !== null;
  const isCorrect = selected === question.correctBiome;
  const correctMeta = biomeMeta(question.correctBiome);

  const choose = (option: WorldBiomeId) => {
    if (answered) return;
    setSelected(option);
    if (option === question.correctBiome) setScore((value) => value + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="flex h-full flex-col justify-center rounded-[2px] border border-line bg-page/60 p-6 text-center">
        <p className="eyebrow justify-center">Quiz complete</p>
        <p className="mt-3 font-display text-4xl text-ink">
          {score} / {questions.length}
        </p>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          {score === questions.length
            ? "Every biome matched. Try explaining each answer with one climate clue and one adaptation."
            : "Revisit the field guides or map filters, then try the quiz again."}
        </p>
        <div className="mt-5 flex justify-center">
          <Button type="button" variant="secondary" size="sm" onClick={restart}>
            Try the quiz again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">
          Question {index + 1} of {questions.length}
        </p>
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">Score {score}</p>
      </div>
      <h3 className="mt-3 font-display text-2xl text-ink">Which biome is {question.name}?</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{question.clue}</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2" role="group" aria-label="Biome answer options">
        {question.options.map((option) => {
          const meta = biomeMeta(option);
          const chosen = selected === option;
          const isCorrectOption = option === question.correctBiome;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              disabled={answered}
              aria-pressed={chosen}
              className={cn(
                "flex items-center justify-between gap-2 rounded-[2px] border px-3.5 py-3 text-left text-sm transition-colors disabled:cursor-default",
                !answered && "border-line bg-surface text-ink hover:border-leaf/50 hover:bg-sunken",
                answered && isCorrectOption && "border-leaf bg-leaf/15 text-ink",
                answered && chosen && !isCorrectOption && "border-danger/60 bg-danger/10 text-ink",
                answered && !chosen && !isCorrectOption && "border-line bg-surface text-muted opacity-70",
              )}
            >
              <span>{meta.shortLabel}</span>
              {answered && isCorrectOption ? <span aria-hidden="true">✓</span> : null}
              {answered && chosen && !isCorrectOption ? <span aria-hidden="true">×</span> : null}
            </button>
          );
        })}
      </div>
      {answered ? (
        <div className="mt-4 rounded-[2px] border border-line bg-sunken/70 p-4" aria-live="polite">
          <p className="text-sm font-medium text-ink">
            {isCorrect ? "Correct." : `Not quite — ${question.name} is classified as ${correctMeta.label}.`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{correctMeta.description}</p>
          <Button type="button" size="sm" className="mt-3" onClick={next}>
            {index + 1 >= questions.length ? "See my score" : "Next question"}
          </Button>
        </div>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted">Choose the biome that best fits the clue.</p>
      )}
    </div>
  );
}

function ClimateComparison({ catalog }: { catalog: WorldCatalog }) {
  const defaultA = catalog.regions.find((region) => region.slug === "amazon-rainforest")?.slug ?? catalog.regions[0]?.slug ?? "";
  const defaultB = catalog.regions.find((region) => region.slug === "sahara-desert")?.slug ?? catalog.regions[1]?.slug ?? "";
  const [slugA, setSlugA] = useState(defaultA);
  const [slugB, setSlugB] = useState(defaultB);
  const regionA = catalog.regions.find((region) => region.slug === slugA) ?? catalog.regions[0]!;
  const regionB = catalog.regions.find((region) => region.slug === slugB) ?? catalog.regions[0]!;

  const selectClass =
    "mt-1.5 h-10 w-full rounded-[2px] border border-line bg-page px-3 text-sm text-ink focus:border-leaf focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf/30";

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          First region
          <select value={slugA} onChange={(event) => setSlugA(event.target.value)} className={selectClass}>
            {catalog.regions.map((region) => (
              <option key={region.slug} value={region.slug}>
                {region.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-ink">
          Second region
          <select value={slugB} onChange={(event) => setSlugB(event.target.value)} className={selectClass}>
            {catalog.regions.map((region) => (
              <option key={region.slug} value={region.slug}>
                {region.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[regionA, regionB].map((region, index) => (
          <article key={`${region.slug}-${index}`} className="rounded-[2px] border border-line bg-page/60 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="forest">{region.biomeLabel}</Badge>
              {regionA.slug === regionB.slug ? (
                <span className="text-xs text-muted">Same region selected twice</span>
              ) : null}
            </div>
            <h3 className="mt-2 text-xl leading-tight">{region.name}</h3>
            <p className="mt-1 text-xs text-muted">
              {region.continentLabel}, {formatCoordinates(region.latitude, region.longitude)}
            </p>
            <dl className="mt-4 space-y-3 text-sm leading-relaxed">
              <div>
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Climate classification</dt>
                <dd className="mt-1 text-ink/85">{region.climateBrief}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Temperature</dt>
                <dd className="mt-1 text-ink/85">{region.temperatureBrief}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Precipitation</dt>
                <dd className="mt-1 text-ink/85">{region.precipitationBrief}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Seasons</dt>
                <dd className="mt-1 text-ink/85">{region.seasonsBrief}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Compare what drives the difference: latitude, elevation, ocean currents, rain shadows or continentality. Regional
        summaries cannot capture every microclimate; follow the references on each field guide for primary detail.
      </p>
    </div>
  );
}

export function WorldActivities({ catalog }: { catalog: WorldCatalog }) {
  return (
    <section id="world-activities" aria-labelledby="world-activities-heading" className="border-t border-line bg-sunken/35">
      <div className="container-page py-12 md:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">Field activities</p>
          <h2 id="world-activities-heading" className="mt-3 text-3xl md:text-4xl">
            Practice thinking like an ecologist
          </h2>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
            Two quick exercises connect the map to the science: identify biomes from environmental clues, then compare
            climate drivers between two very different places.
          </p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="biome-quiz-heading" className="card-lab p-5 sm:p-6">
            <p className="eyebrow">Activity 01</p>
            <h3 id="biome-quiz-heading" className="mt-2 text-2xl">
              Biome detective
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Use location, climate and vegetation clues to classify each region.
            </p>
            <div className="mt-5">
              <BiomeQuiz catalog={catalog} />
            </div>
          </section>
          <section aria-labelledby="climate-compare-heading" className="card-lab p-5 sm:p-6">
            <p className="eyebrow">Activity 02</p>
            <h3 id="climate-compare-heading" className="mt-2 text-2xl">
              Climate comparison
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Pick any two regions and compare the environmental conditions that shape their ecosystems.
            </p>
            <div className="mt-5">
              <ClimateComparison catalog={catalog} />
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
