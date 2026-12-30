import Link from "next/link";
import type { TerrariumTypeCard } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { difficultyLabel, ecosystemLabel } from "@/lib/content/labels";

function firstSentence(value?: string | null): string {
  if (!value) return "Not recorded";
  const clean = value.replace(/\s+/g, " ").trim();
  const match = clean.match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : clean;
}

function EnvironmentThumb({
  environment,
  priority,
}: {
  environment: TerrariumTypeCard;
  priority?: boolean;
}) {
  if (environment.mainImage?.image?.asset?._ref) {
    return (
      <span className="block h-12 w-16 shrink-0 overflow-hidden border border-line bg-sunken">
        <SanityImage
          image={environment.mainImage}
          alt={environment.mainImage.alt ?? environment.title}
          sizes="64px"
          priority={priority}
        />
      </span>
    );
  }
  return (
    <span className="flex h-12 w-16 shrink-0 items-center justify-center border border-dashed border-line-strong bg-sunken/60 px-1 text-center font-sans text-[10px] leading-tight text-muted">
      No photo
    </span>
  );
}

export function EnvironmentComparisonTable({ environments }: { environments: TerrariumTypeCard[] }) {
  return (
    <table className="block w-full border-collapse text-left md:table">
      <caption className="sr-only">
        Comparison of terrarium environments by humidity, ventilation and build difficulty
      </caption>
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-ink/70">
          <th scope="col" className="py-2.5 pr-4 font-sans text-[12px] font-semibold text-ink">
            Environment
          </th>
          <th scope="col" className="w-[23%] px-3 py-2.5 font-sans text-[12px] font-semibold text-ink">
            Humidity
          </th>
          <th scope="col" className="w-[25%] px-3 py-2.5 font-sans text-[12px] font-semibold text-ink">
            Ventilation
          </th>
          <th scope="col" className="w-[12%] px-3 py-2.5 font-sans text-[12px] font-semibold text-ink">
            Difficulty
          </th>
          <th scope="col" className="w-[8%] py-2.5 pl-3 text-right font-sans text-[12px] font-semibold text-ink">
            <span className="sr-only">Record</span>
          </th>
        </tr>
      </thead>
      <tbody className="block border-t border-ink/70 md:table-row-group md:border-t-0">
        {environments.map((environment, index) => (
          <tr
            key={environment._id}
            className="block border-b border-line py-4 align-top transition-colors hover:bg-sunken/35 md:table-row md:py-0"
          >
            <td className="block md:table-cell md:py-3.5 md:pr-4">
              <Link href={`/terrarium-types/${environment.slug.current}`} className="group flex items-start gap-3">
                <EnvironmentThumb environment={environment} priority={index === 0} />
                <span className="min-w-0">
                  <span className="block font-sans text-[15px] font-semibold leading-snug text-ink group-hover:text-leaf">
                    {environment.title}
                  </span>
                  <span className="mt-0.5 block font-sans text-[12px] text-muted">
                    {ecosystemLabel(environment.enclosureType)}
                  </span>
                </span>
              </Link>
            </td>
            <td className="mt-2.5 block font-serif text-[14px] leading-snug text-ink/85 md:mt-0 md:table-cell md:px-3 md:py-3.5">
              <span className="mr-1.5 font-sans text-[12px] text-muted md:hidden">Humidity:</span>
              {firstSentence(environment.humidityProfile ?? environment.humidity)}
            </td>
            <td className="mt-1 block font-serif text-[14px] leading-snug text-ink/85 md:mt-0 md:table-cell md:px-3 md:py-3.5">
              <span className="mr-1.5 font-sans text-[12px] text-muted md:hidden">Ventilation:</span>
              {firstSentence(environment.ventilationProfile)}
            </td>
            <td className="mt-1 block font-sans text-[13px] leading-snug text-ink/85 md:mt-0 md:table-cell md:px-3 md:py-3.5">
              <span className="mr-1.5 text-muted md:hidden">Difficulty:</span>
              {difficultyLabel(environment.difficulty)}
            </td>
            <td className="mt-2 block md:mt-0 md:table-cell md:py-3.5 md:pl-3 md:text-right">
              <Link
                href={`/terrarium-types/${environment.slug.current}`}
                className="font-sans text-[12px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:text-leaf"
              >
                View
                <span className="sr-only"> {environment.title}</span>
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
