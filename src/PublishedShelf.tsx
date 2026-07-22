"use client";

import { useMemo, useState } from "react";
import Markdown from "react-markdown";
import { contentItems, type ContentItem, type ContentKind } from "./generated-content";

const sectionKinds: Record<string, ContentKind[]> = {
  poems: ["poem"],
  essays: ["essay"],
  photography: ["photography"],
  movement: ["movement"],
  research: ["research"],
};

const kindLabels: Record<ContentKind, string> = {
  poem: "诗",
  essay: "随笔",
  photography: "摄影",
  movement: "训练",
  research: "研究",
};

const headings: Record<string, { kicker: string; title: string }> = {
  home: { kicker: "NEW GROWTH", title: "新近长出的内容" },
  poems: { kicker: "NEW POEMS", title: "后来写下的诗" },
  essays: { kicker: "FIELD NOTES", title: "新近随笔" },
  photography: { kicker: "NEW FRAMES", title: "新收进的影像" },
  movement: { kicker: "BODY LOG", title: "身体近况" },
  research: { kicker: "RESEARCH LOG", title: "研究更新" },
};

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(`${date}T00:00:00`));
}

function itemMeta(item: ContentItem) {
  return [item.location, item.distance, item.pace, item.heartRate, item.status]
    .filter(Boolean)
    .join(" · ");
}

function TextEntry({ item, compact }: { item: ContentItem; compact: boolean }) {
  const meta = itemMeta(item);
  return <article className={`published-entry entry-${item.kind}`}>
    <div className="published-no">{kindLabels[item.kind]}</div>
    <div>
      <p>{dateLabel(item.date)} {meta && ` / ${meta}`}</p>
      <h3>{item.title}</h3>
      {item.question && <blockquote>{item.question}</blockquote>}
      {item.excerpt && <blockquote>{item.excerpt}</blockquote>}
      {item.progress !== null && <div className="content-progress" aria-label={`研究进度 ${item.progress}%`}>
        <i style={{ width: `${item.progress}%` }} />
        <span>{item.progress}%</span>
      </div>}
      {!compact && item.kind === "poem" && <div className="published-poem-lines">
        {item.body.split("\n").map((line, index) => <p key={index}>{line || "\u00a0"}</p>)}
      </div>}
      {!compact && item.kind !== "poem" && <details className="content-details">
        <summary>阅读全文</summary>
        <div className="published-body"><Markdown>{item.body}</Markdown></div>
      </details>}
      {item.tags.length > 0 && <div className="published-tags">
        {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>}
    </div>
  </article>;
}

export function PublishedShelf({ section }: { section: string }) {
  const [lightbox, setLightbox] = useState<ContentItem | null>(null);
  const items = useMemo(() => {
    if (section === "home") return contentItems.slice(0, 8);
    const wanted = sectionKinds[section] ?? [];
    return contentItems.filter((item) => wanted.includes(item.kind));
  }, [section]);

  if (items.length === 0) return null;

  const heading = headings[section] ?? headings.home;
  const photos = items.filter((item) => item.kind === "photography" && item.image);
  const entries = items.filter((item) => item.kind !== "photography");

  return <section className={`published-shelf published-${section}`}>
    <header>
      <div>
        <p className="eyebrow">{heading.kicker}</p>
        <h2>{heading.title}</h2>
      </div>
      <span>{items.length} ITEMS FROM CONTENT LIBRARY</span>
    </header>

    {entries.length > 0 && <div className="published-posts">
      {entries.map((item) => <TextEntry key={`${item.kind}-${item.slug}`} item={item} compact={section === "home"} />)}
    </div>}

    {photos.length > 0 && <div className="published-photos">
      {photos.map((item) => <figure key={item.slug} onClick={() => setLightbox(item)}>
        <img src={item.image} alt={item.alt || item.title} loading="lazy" />
        <figcaption>
          <span>{dateLabel(item.date)} / {item.location || item.title}</span>
          <strong>{item.title}</strong>
        </figcaption>
      </figure>)}
    </div>}

    {lightbox && <div className="published-lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
      <button aria-label="关闭图片">×</button>
      <img src={lightbox.image} alt={lightbox.alt || lightbox.title} />
      <p>{lightbox.title}{lightbox.location && ` · ${lightbox.location}`}</p>
    </div>}
  </section>;
}
