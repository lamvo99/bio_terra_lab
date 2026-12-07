import Link from "next/link";
import type { ReactNode } from "react";
import type { PortableTextBlock, PortableTextSpan } from "@/types/content";
import type { ImageWithAlt } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { Diagram } from "@/components/content/diagrams";
import { hrefForType } from "@/lib/content/routes";
import { blockText, headingIdMap } from "@/lib/content/portable-text";

function renderSpan(span: PortableTextSpan, block: PortableTextBlock): ReactNode {
  let content: ReactNode = span.text;
  const marks = span.marks ?? [];

  for (const mark of marks) {
    if (mark === "strong") content = <strong>{content}</strong>;
    else if (mark === "em") content = <em>{content}</em>;
    else if (mark === "sci") content = <em className="italic">{content}</em>;
    else if (mark === "code") content = <code>{content}</code>;
    else {
      const definition = block.markDefs?.find((item) => item._key === mark);
      if (definition?._type === "link" && definition.href) {
        const external = definition.openInNewTab;
        content = (
          <a
            href={definition.href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {content}
          </a>
        );
      } else if (definition?._type === "internalLink") {
        const reference = definition.reference as
          | { _ref?: string; _type?: string; slug?: { current?: string } | null }
          | null
          | undefined;
        const href =
          reference?._type && reference.slug?.current
            ? hrefForType(reference._type, reference.slug.current)
            : null;
        content = href ? <Link href={href}>{content}</Link> : content;
      }
    }
  }

  return <span key={span._key}>{content}</span>;
}

function BlockChildren({ block }: { block: PortableTextBlock }) {
  return <>{(block.children ?? []).map((span) => renderSpan(span, block))}</>;
}

export function PortableText({ value, prose = true }: { value?: PortableTextBlock[] | null; prose?: boolean }) {
  if (!value || value.length === 0) {
    return null;
  }

  const rendered: ReactNode[] = [];
  const ids = headingIdMap(value);
  let listBuffer: { type: "bullet" | "number"; items: PortableTextBlock[] } | null = null;

  const flushList = () => {
    if (!listBuffer) return;
    const items = listBuffer.items.map((item) => (
      <li key={item._key}>
        <BlockChildren block={item} />
      </li>
    ));
    rendered.push(
      listBuffer.type === "bullet" ? <ul key={`list-${listBuffer.items[0]?._key}`}>{items}</ul> : <ol key={`list-${listBuffer.items[0]?._key}`}>{items}</ol>,
    );
    listBuffer = null;
  };

  for (const block of value) {
    if (block._type === "block" && block.listItem) {
      if (listBuffer && listBuffer.type !== block.listItem) flushList();
      listBuffer = listBuffer ?? { type: block.listItem, items: [] };
      listBuffer.items.push(block);
      continue;
    }

    flushList();

    if (block._type === "calloutBlock") {
      const tone = block.tone ?? "note";
      const toneClass =
        tone === "caution"
          ? "border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)]"
          : tone === "tip"
            ? "border-leaf/30 bg-leaf/8"
            : "border-line bg-page/80";
      rendered.push(
        <aside key={block._key} className={`my-8 rounded-md border px-5 py-4 ${toneClass}`}>
          {block.title ? <p className="mb-1 text-sm font-semibold text-ink">{block.title}</p> : null}
          <p className="text-[0.9375rem] leading-relaxed text-ink/85">{block.text}</p>
        </aside>,
      );
      continue;
    }

    if (block._type === "diagramBlock" && block.diagram) {
      rendered.push(
        <Diagram key={block._key} name={block.diagram} title={block.title} caption={block.caption} />,
      );
      continue;
    }

    if (block._type === "tableBlock" && block.rows?.length) {
      const [head, ...body] = block.rows;
      rendered.push(
        <figure key={block._key} className="my-8 overflow-x-auto">
          {block.title ? (
            <figcaption className="mb-2 font-display text-lg text-ink">{block.title}</figcaption>
          ) : null}
          <table>
            {block.hasHeaderRow && head ? (
              <thead>
                <tr>
                  {head.cells.map((cell, index) => (
                    <th key={`${block._key}-h-${index}`} scope="col">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {(block.hasHeaderRow ? body : block.rows).map((row) => (
                <tr key={row._key}>
                  {row.cells.map((cell, index) => (
                    <td key={`${row._key}-${index}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>,
      );
      continue;
    }

    if (block._type === "contentImage" || block._type === "imageWithAlt") {
      if (!block.image?.asset?._ref) continue;
      rendered.push(
        <figure key={block._key} className="my-8">
          <span className="relative block aspect-[16/9] overflow-hidden rounded-md">
            <SanityImage
              image={{ image: block.image, alt: block.alt }}
              fallbackSeed={block._key}
              alt={block.alt ?? undefined}
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </span>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
          <ImageCredit
            image={{
              image: block.image,
              alt: block.alt,
              caption: block.caption,
              creator: block.creator,
              sourceName: block.sourceName,
              sourceUrl: block.sourceUrl,
              licenseName: block.licenseName,
              licenseUrl: block.licenseUrl,
              rightsStatus: block.rightsStatus as ImageWithAlt["rightsStatus"],
              attributionRequired: block.attributionRequired,
            }}
            className="mt-1.5"
          />
        </figure>,
      );
      continue;
    }

    if (block._type !== "block") continue;

    const text = blockText(block);
    if (!text.trim()) continue;
    const style = block.style ?? "normal";

    if (style === "h2") {
      rendered.push(
        <h2 key={block._key} id={ids.get(block._key)}>
          <BlockChildren block={block} />
        </h2>,
      );
    } else if (style === "h3") {
      rendered.push(
        <h3 key={block._key} id={ids.get(block._key)}>
          <BlockChildren block={block} />
        </h3>,
      );
    } else if (style === "h4") {
      rendered.push(
        <h4 key={block._key}>
          <BlockChildren block={block} />
        </h4>,
      );
    } else if (style === "blockquote") {
      rendered.push(
        <blockquote key={block._key}>
          <BlockChildren block={block} />
        </blockquote>,
      );
    } else {
      rendered.push(
        <p key={block._key}>
          <BlockChildren block={block} />
        </p>,
      );
    }
  }

  flushList();

  return prose ? <div className="rich-text">{rendered}</div> : <>{rendered}</>;
}
