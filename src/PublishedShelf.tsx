"use client";

import { useEffect, useMemo, useState } from "react";
import Markdown from "react-markdown";
import { contentItems, type ContentItem, type ContentKind } from "./generated-content";
import { ReaderInteractions } from "./ReaderInteractions";

const sectionKinds: Record<string, ContentKind[]> = {
  poems: ["poem"],
  essays: ["essay"],
  photography: ["photography"],
  movement: ["movement"],
  research: ["research"],
};

const folders: Record<ContentKind, string> = {
  poem: "poems",
  essay: "essays",
  photography: "photography",
  movement: "movement",
  research: "research",
};

const kindLabels: Record<ContentKind, string> = {
  poem: "诗",
  essay: "随笔",
  photography: "摄影",
  movement: "训练",
  research: "研究",
};

const headings: Record<string, { kicker: string; title: string }> = {
  home: { kicker: "MORE FROM THE GARDEN", title: "精选以外，最近长出的内容" },
  poems: { kicker: "POETRY", title: "写下来的诗" },
  essays: { kicker: "FIELD NOTES", title: "随笔与行旅" },
  photography: { kicker: "PHOTOGRAPHY", title: "收进花园的影像" },
  movement: { kicker: "BODY LOG", title: "身体近况" },
  research: { kicker: "RESEARCH LOG", title: "研究更新" },
};

export function contentHref(item: ContentItem) {
  return `/${folders[item.kind]}/${item.slug}/`;
}

export function contentKey(item: ContentItem) {
  return `${item.kind}:${item.slug}`;
}

export const topicGroups = Array.from(
  contentItems.reduce((groups, item) => {
    if (!item.topic || !item.topicSlug) return groups;
    const current = groups.get(item.topicSlug) ?? { slug: item.topicSlug, title: item.topic, items: [] as ContentItem[] };
    current.items.push(item);
    groups.set(item.topicSlug, current);
    return groups;
  }, new Map<string, { slug: string; title: string; items: ContentItem[] }>()),
).map(([, group]) => group);

export function dateLabel(date: string) {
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

function homeItems(excludedKeys: Set<string>) {
  const selected: ContentItem[] = [];
  const seenPhotoTopics = new Set<string>();
  for (const item of contentItems) {
    if (excludedKeys.has(contentKey(item))) continue;
    if (item.kind === "photography" && item.topicSlug) {
      if (seenPhotoTopics.has(item.topicSlug)) continue;
      seenPhotoTopics.add(item.topicSlug);
    }
    selected.push(item);
    if (selected.length === 7) break;
  }
  return selected;
}

function EntryCard({ item, compact = false }: { item: ContentItem; compact?: boolean }) {
  const meta = itemMeta(item);
  return <article className={`published-entry entry-${item.kind}`}>
    <div className="published-no">{kindLabels[item.kind]}</div>
    <div>
      <p>{dateLabel(item.date)} {meta && ` / ${meta}`}</p>
      <h3><a href={contentHref(item)}>{item.title}</a></h3>
      {item.question && <blockquote>{item.question}</blockquote>}
      {item.excerpt && <blockquote>{item.excerpt}</blockquote>}
      {item.progress !== null && <div className="content-progress" aria-label={`研究进度 ${item.progress}%`}>
        <i style={{ width: `${item.progress}%` }} />
        <span>{item.progress}%</span>
      </div>}
      {!compact && <a className="entry-read" href={contentHref(item)}>打开这一页 <span>↗</span></a>}
      {item.topic && <a className="topic-chip" href={`/topics/${item.topicSlug}/`}>沿着“{item.topic}”继续读</a>}
      {item.tags.length > 0 && <div className="published-tags">
        {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>}
    </div>
  </article>;
}

function PhotoLightbox({ item, close }: { item: ContentItem; close: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [close]);

  return <div className="published-lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={close}>
    <button aria-label="关闭图片" onClick={close}>×</button>
    <img src={item.image} alt={item.alt || item.title} onClick={(event) => event.stopPropagation()} />
    <div className="published-lightbox-caption" onClick={(event) => event.stopPropagation()}>
      <p>{item.title}{item.location && ` · ${item.location}`}</p>
      <a href={contentHref(item)}>打开照片页面 ↗</a>
    </div>
  </div>;
}

export function PublishedShelf({ section, exclude = [] }: { section: string; exclude?: string[] }) {
  const [query, setQuery] = useState("");
  const [lightbox, setLightbox] = useState<ContentItem | null>(null);
  const excludedKeys = useMemo(() => new Set(exclude), [exclude]);
  const baseItems = useMemo(() => {
    if (section === "home") return homeItems(excludedKeys);
    const wanted = sectionKinds[section] ?? [];
    return contentItems.filter((item) => wanted.includes(item.kind));
  }, [excludedKeys, section]);
  const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");
  const items = normalizedQuery
    ? baseItems.filter((item) => [item.title, item.excerpt, item.body, item.topic, ...item.tags].join(" ").toLocaleLowerCase("zh-CN").includes(normalizedQuery))
    : baseItems;

  if (baseItems.length === 0) return <section className="published-empty">
    <span>⌁</span>
    <h2>这一页正在生长</h2>
    <p>新的内容会从内容库中自动来到这里。</p>
  </section>;

  const heading = headings[section] ?? headings.home;
  const photos = items.filter((item) => item.kind === "photography" && item.image);
  const entries = items.filter((item) => item.kind !== "photography");
  const searchable = section !== "home" && baseItems.length > 1;

  return <section className={`published-shelf published-${section}`}>
    <header>
      <div>
        <p className="eyebrow">{heading.kicker}</p>
        <h2>{heading.title}</h2>
      </div>
      <span>{baseItems.length} 页真实记录</span>
    </header>

    {searchable && <label className="content-search">
      <span>在这一栏寻找</span>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入标题、正文或标签" />
    </label>}

    {items.length === 0 && <div className="published-empty compact">
      <span>⌁</span><p>没有找到这片叶子，换一个词试试。</p>
    </div>}

    {entries.length > 0 && <div className="published-posts">
      {entries.map((item) => <EntryCard key={`${item.kind}-${item.slug}`} item={item} compact={section === "home"} />)}
    </div>}

    {photos.length > 0 && <div className="published-photos">
      {photos.map((item) => <figure key={item.slug}>
        <button className="photo-open" onClick={() => setLightbox(item)} aria-label={`放大查看：${item.title}`}>
          <img src={item.image} alt={item.alt || item.title} loading="lazy" />
        </button>
        <figcaption>
          <span>{dateLabel(item.date)} / {item.location || item.title}</span>
          <strong><a href={contentHref(item)}>{item.title}</a></strong>
        </figcaption>
      </figure>)}
    </div>}

    {lightbox && <PhotoLightbox item={lightbox} close={() => setLightbox(null)} />}
  </section>;
}

export function ContentDetail({
  section,
  slug,
  savedKeys,
  onToggleSave,
}: {
  section: string;
  slug: string;
  savedKeys: string[];
  onToggleSave: (item: ContentItem) => void;
}) {
  const kinds = sectionKinds[section] ?? [];
  const item = contentItems.find((entry) => kinds.includes(entry.kind) && entry.slug === slug);
  if (!item) return <section className="content-not-found">
    <p className="eyebrow">PAGE NOT FOUND</p>
    <h1>这一页还没有长出来</h1>
    <a href={`/${section}/`}>回到栏目</a>
  </section>;

  const related = item.topicSlug
    ? contentItems.filter((entry) => entry.topicSlug === item.topicSlug && entry.slug !== item.slug)
    : [];

  return <article className={`content-page content-page-${item.kind}`}>
    <nav className="content-breadcrumb">
      <a href={`/${section}/`}>{kindLabels[item.kind]}</a><span>／</span><span>{item.title}</span>
    </nav>
    <header>
      <p className="eyebrow">{kindLabels[item.kind]} · {dateLabel(item.date)}</p>
      <h1>{item.title}</h1>
      {item.excerpt && item.kind !== "poem" && <p className="content-deck">{item.excerpt}</p>}
      {item.topic && <a className="topic-chip" href={`/topics/${item.topicSlug}/`}>专题小径 · {item.topic}</a>}
    </header>
    {item.image && <figure className="content-hero-photo">
      <img src={item.image} alt={item.alt || item.title} />
      <figcaption>{item.kind === "photography"
        ? [item.location, item.time].filter(Boolean).join(" · ")
        : item.alt || item.title}</figcaption>
    </figure>}
    {item.kind === "poem"
      ? <div className="content-poem">{item.body.split("\n").map((line, index) => <p key={index}>{line || "\u00a0"}</p>)}</div>
      : item.body && <div className="content-prose"><Markdown>{item.body}</Markdown></div>}
    <ReaderInteractions item={item} saved={savedKeys.includes(contentKey(item))} onToggleSave={onToggleSave} />
    {item.tags.length > 0 && <footer className="published-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</footer>}
    {related.length > 0 && <aside className="related-path">
      <p className="eyebrow">CONTINUE THE PATH</p>
      <h2>沿着“{item.topic}”继续</h2>
      <div>{related.map((entry) => <a key={`${entry.kind}-${entry.slug}`} href={contentHref(entry)}>
        <span>{kindLabels[entry.kind]} · {dateLabel(entry.date)}</span>
        <strong>{entry.title}</strong>
      </a>)}</div>
    </aside>}
  </article>;
}

export function TopicIndex() {
  return <section className="topic-index">
    <header>
      <p className="eyebrow">THEMATIC PATHS · 专题小径</p>
      <h1>让不同日子里的文字与影像，<br />在这里重新相遇。</h1>
    </header>
    <div className="topic-grid">{topicGroups.map((topic, index) => {
      const photo = topic.items.find((item) => item.image);
      return <a className="topic-card" href={`/topics/${topic.slug}/`} key={topic.slug}>
        {photo && <img src={photo.image} alt="" />}
        <span>PATH 0{index + 1} · {topic.items.length} 页</span>
        <h2>{topic.title}</h2>
        <p>{topic.items.map((item) => kindLabels[item.kind]).filter((value, itemIndex, values) => values.indexOf(value) === itemIndex).join("、")}</p>
      </a>;
    })}</div>
  </section>;
}

export function TopicDetail({ slug }: { slug: string }) {
  const topic = topicGroups.find((entry) => entry.slug === slug);
  if (!topic) return <section className="content-not-found"><p className="eyebrow">PATH NOT FOUND</p><h1>这条小径还没有名字</h1><a href="/topics/">查看全部专题</a></section>;
  const photos = topic.items.filter((item) => item.kind === "photography");
  const entries = topic.items.filter((item) => item.kind !== "photography");
  return <section className="topic-detail">
    <header>
      <a href="/topics/">← 全部专题</a>
      <p className="eyebrow">THEMATIC PATH · 专题小径</p>
      <h1>{topic.title}</h1>
      <p>{topic.items.length} 页文字与影像，在同一条路径上彼此照应。</p>
    </header>
    <div className="published-posts">{entries.map((item) => <EntryCard key={`${item.kind}-${item.slug}`} item={item} />)}</div>
    {photos.length > 0 && <div className="topic-photo-strip">{photos.map((item) => <a href={contentHref(item)} key={item.slug}>
      <img src={item.image} alt={item.alt || item.title} />
      <span>{item.title}</span>
    </a>)}</div>}
  </section>;
}
