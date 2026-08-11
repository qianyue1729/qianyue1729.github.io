"use client";

import { type AnchorHTMLAttributes, useEffect, useMemo, useState } from "react";
import { contentItems, type ContentItem, type ContentKind } from "./generated-content";
import { ContentDetail, PublishedShelf, TopicDetail, TopicIndex, contentHref, contentKey, dateLabel, topicGroups } from "./PublishedShelf";
import { PaperSlipsDrawer } from "./ReaderInteractions";

function Link({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={href} {...props} />;
}

export const validSections = ["poems", "essays", "photography", "movement", "research", "topics"];
type Section = "home" | "poems" | "essays" | "photography" | "movement" | "research" | "topics";

const baseNav = [
  ["home", "/", "花园"],
  ["poems", "/poems/", "诗"],
  ["essays", "/essays/", "随笔"],
  ["photography", "/photography/", "摄影"],
  ["movement", "/movement/", "身体"],
  ["research", "/research/", "研究"],
  ["topics", "/topics/", "小径"],
] as const;

const nav = baseNav.filter(([key]) => {
  if (key === "movement") return contentItems.some((item) => item.kind === "movement");
  if (key === "research") return contentItems.some((item) => item.kind === "research");
  return true;
});

const introCopy: Record<Exclude<Section, "home" | "topics">, { no: string; en: string; title: string; note: string }> = {
  poems: { no: "壹", en: "POETRY · 私人诗集", title: "在语言安静下来的地方", note: "诗不是答案。它只是让一件事物，在被解释之前多停留一会儿。" },
  essays: { no: "贰", en: "ESSAYS & FIELD NOTES · 随笔", title: "给变化缓慢的事物留一页纸", note: "关于观看、远行、历史与身体，写下那些没有必要成为结论的部分。" },
  photography: { no: "叁", en: "PHOTOGRAPHIC ARCHIVE · 摄影", title: "光经过世界时，我恰好在那里", note: "不为证明到过，只保存那些让我停下来的光线、距离和沉默。" },
  movement: { no: "肆", en: "BODY IN MOTION · 身体", title: "用脚步丈量看不见的生长", note: "训练记录会从内容库来到这里，留下身体真实经过的时间。" },
  research: { no: "伍", en: "RESEARCH LOG · 研究", title: "研究那些正在改变我们的问题", note: "公开研究方向、阶段判断与仍然没有答案的问题。" },
};

function latest(kind: ContentKind) {
  return contentItems.find((item) => item.kind === kind);
}

function firstContentLine(item: ContentItem) {
  return (item.excerpt || item.body)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean) || item.title;
}

const homeSelection = (() => {
  const poem = latest("poem");
  const essay = latest("essay");
  const photo = latest("photography");
  const activeLog = latest("research") || latest("movement");
  const used = new Set([poem, essay, photo, activeLog].filter(Boolean).map((item) => contentKey(item!)));
  const reflection = contentItems.find((item) => item.kind !== "photography" && !used.has(contentKey(item)));
  if (reflection) used.add(contentKey(reflection));
  const fieldNote = contentItems.find((item) => item.kind === "poem" && !used.has(contentKey(item)));
  if (fieldNote) used.add(contentKey(fieldNote));
  return { poem, essay, photo, activeLog, reflection, fieldNote, excludedKeys: Array.from(used) };
})();

function Header({
  section,
  dark,
  setDark,
  slipCount,
  openSlips,
}: {
  section: string;
  dark: boolean;
  setDark: (value: boolean) => void;
  slipCount: number;
  openSlips: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(scrollY > 24);
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
    <Link className="brand" href="/"><span>未迟</span><i>Wei Chi</i></Link>
    <nav aria-label="主导航">{nav.map(([key, href, label]) =>
      <Link key={key} className={section === key ? "active" : ""} href={href}>{label}</Link>,
    )}</nav>
    <div className="header-actions">
      <button className="paper-slips-trigger" type="button" onClick={openSlips} aria-label={`打开我的纸签，共 ${slipCount} 页`}>
        <span>笺</span><i>纸签{slipCount > 0 ? ` ${slipCount}` : ""}</i>
      </button>
      <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label="切换明暗模式">
        <span>{dark ? "日" : "月"}</span><i>{dark ? "LIGHT" : "DARK"}</i>
      </button>
    </div>
  </header>;
}

function Intro({ no, en, title, note }: { no: string; en: string; title: string; note: string }) {
  return <section className="page-intro reveal">
    <span className="section-no">{no}</span>
    <div><p className="eyebrow">{en}</p><h1>{title}</h1></div>
    <p className="intro-note">{note}</p>
  </section>;
}

function HomePhoto({ item }: { item: ContentItem }) {
  return <Link className="feature-photo reveal delay-1" href={contentHref(item)}>
    <div className="image-shell ready"><img src={item.image} alt={item.alt || item.title} /></div>
    <div className="photo-caption"><span>{item.location || dateLabel(item.date)}</span><strong>{item.title}</strong></div>
  </Link>;
}

function Home() {
  const { poem, essay, photo, activeLog, reflection, fieldNote } = homeSelection;
  const now = new Date();
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(now).toUpperCase();
  const counts = useMemo(() => {
    const grouped = new Map<ContentKind, number>();
    for (const item of contentItems) grouped.set(item.kind, (grouped.get(item.kind) ?? 0) + 1);
    return grouped;
  }, []);

  return <>
    <section className="hero">
      <div className="hero-coord reveal">PAPER & PIXELS<br />STILL GROWING</div>
      <div className="hero-main reveal delay-1">
        <p className="eyebrow">A QUIET FIELD OF WORDS & IMAGES</p>
        <h1>把日子写成<br /><em>一座缓慢生长的花园。</em></h1>
        <p className="hero-deck">这里收藏真实写下的诗、走过的地方、身体留下的刻度，以及仍在形成中的问题。</p>
      </div>
      <div className="hero-season reveal delay-2">
        <span>今日花园</span><strong>{day}</strong><small>{contentItems.length} 页记录 · {topicGroups.length} 条小径</small>
      </div>
      <div className="scroll-note">向下，进入近来的生活 <i>↓</i></div>
    </section>

    <section className="canvas">
      {poem && <article className="poem-card reveal">
        <div className="card-kicker"><span>01</span>近作 · POEM</div>
        <h2>{poem.title}</h2>
        <p>{poem.body.split("\n").filter(Boolean).slice(0, 4).map((line) => <span key={line}>{line}<br /></span>)}</p>
        <Link className="text-link" href={contentHref(poem)}>继续读这一页</Link>
      </article>}

      {photo && <HomePhoto item={photo} />}

      {reflection && <article className="status-card reveal delay-2">
        <div className="pulse" />
        <p className="eyebrow">FROM THE LIBRARY · 花园手记</p>
        <h3>“{firstContentLine(reflection)}”</h3>
        <div className="status-meta">
          <span>{dateLabel(reflection.date)}</span>
          <Link href={contentHref(reflection)}>{reflection.title} ↗</Link>
        </div>
      </article>}

      {essay && <article className="essay-card reveal">
        <div className="card-kicker"><span>02</span>最近随笔 · NOTES</div>
        <p className="essay-date">{dateLabel(essay.date)}</p>
        <h2>{essay.title}</h2>
        <p>{essay.excerpt}</p>
        <Link className="arrow-link" href={contentHref(essay)} aria-label={`阅读：${essay.title}`}>↗</Link>
      </article>}

      <article className="movement-card reveal delay-1">
        <div className="movement-head">
          <div><span>已收录内容</span><strong>{contentItems.length}<small> 页</small></strong></div>
          <div><span>专题小径</span><b>{topicGroups.length}</b></div>
        </div>
        <div className="garden-bars">{(["poem", "essay", "photography", "movement", "research"] as ContentKind[]).map((kind) =>
          <i key={kind} style={{ height: `${Math.max(8, (counts.get(kind) ?? 0) * 13)}%` }} />,
        )}</div>
        <div className="days"><span>诗</span><span>随笔</span><span>摄影</span><span>身体</span><span>研究</span></div>
        <Link className="text-link" href="/topics/">沿专题小径继续</Link>
      </article>

      {activeLog && <article className="research-card reveal delay-2">
        <div className="card-kicker"><span>03</span>{activeLog.kind === "research" ? "最近研究" : "最近训练"}</div>
        <div className="research-index">{activeLog.status || activeLog.distance || "NEW"}</div>
        <h2>{activeLog.title}</h2>
        <p>{activeLog.question || activeLog.excerpt}</p>
        <Link className="text-link" href={contentHref(activeLog)}>打开记录</Link>
      </article>}

      <article className="book-card topic-home-card reveal">
        <div className="book-spine">THEMATIC PATHS</div>
        <div>
          <p className="eyebrow">专题小径</p>
          <h2>让诗、随笔与影像彼此相认</h2>
          <div className="home-topic-links">{topicGroups.map((topic) =>
            <Link href={`/topics/${topic.slug}/`} key={topic.slug}>
              <span>{topic.items.length} 页</span><strong>{topic.title}</strong>
            </Link>,
          )}</div>
        </div>
      </article>

      {fieldNote && <article className="field-note reveal delay-1">
        <span>{dateLabel(fieldNote.date)} / {fieldNote.title}</span>
        <p>{fieldNote.body.split("\n").filter(Boolean).slice(-2).map((line) => <span key={line}>{line}<br /></span>)}</p>
        <i>未迟</i>
      </article>}
    </section>
  </>;
}

function SectionLanding({ section }: { section: Exclude<Section, "home" | "topics"> }) {
  return <><Intro {...introCopy[section]} /><PublishedShelf section={section} /></>;
}

export function Garden({ section: raw, slug = "" }: { section: string; slug?: string }) {
  const section = (raw || "home") as Section;
  const [dark, setDark] = useState(false);
  const [slipsOpen, setSlipsOpen] = useState(false);
  const [savedKeys, setSavedKeys] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("garden-paper-slips-v1") || "[]");
      if (!Array.isArray(stored)) return [];
      const validKeys = new Set(contentItems.map(contentKey));
      return Array.from(new Set(stored.filter((key): key is string => typeof key === "string" && validKeys.has(key)))).slice(0, 100);
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const storedTheme = localStorage.getItem("garden-theme");
    setDark(storedTheme === "dark" || (!storedTheme && matchMedia("(prefers-color-scheme: dark)").matches));
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("garden-theme", dark ? "dark" : "light");
  }, [dark]);

  const roam = () => {
    if (contentItems.length === 0) return;
    const item = contentItems[Math.floor(Math.random() * contentItems.length)];
    location.href = contentHref(item);
  };

  const toggleSlip = (item: ContentItem) => {
    const key = contentKey(item);
    setSavedKeys((current) => {
      const next = current.includes(key)
        ? current.filter((entry) => entry !== key)
        : [key, ...current].slice(0, 100);
      try {
        localStorage.setItem("garden-paper-slips-v1", JSON.stringify(next));
      } catch {
        // Paper slips stay usable for this visit when device storage is unavailable.
      }
      return next;
    });
  };

  const removeSlip = (key: string) => setSavedKeys((current) => {
    const next = current.filter((entry) => entry !== key);
    try {
      localStorage.setItem("garden-paper-slips-v1", JSON.stringify(next));
    } catch {
      // Paper slips stay usable for this visit when device storage is unavailable.
    }
    return next;
  });

  const isContentSection = section !== "home" && section !== "topics";
  return <div className="site-wrap">
    <Header section={section} dark={dark} setDark={setDark} slipCount={savedKeys.length} openSlips={() => setSlipsOpen(true)} />
    <main className={`page page-${section}`}>
      {section === "home" && <><Home /><PublishedShelf section="home" exclude={homeSelection.excludedKeys} /></>}
      {isContentSection && (slug
        ? <ContentDetail
            section={section}
            slug={slug}
            savedKeys={savedKeys}
            onToggleSave={toggleSlip}
          />
        : <SectionLanding section={section} />)}
      {section === "topics" && (slug ? <TopicDetail slug={slug} /> : <TopicIndex />)}
    </main>
    <PaperSlipsDrawer open={slipsOpen} savedKeys={savedKeys} onClose={() => setSlipsOpen(false)} onRemove={removeSlip} />
    <button className="roam" onClick={roam}><span>↝</span><i>随机拾页</i></button>
    <footer className="site-footer">
      <div className="brand"><span>未迟</span><i>Wei Chi</i></div>
      <p>愿我们仍有耐心，<br />听见缓慢事物生长的声音。</p>
      <div>
        <span>PAPER GARDEN</span>
        <span><a href="/rss.xml">RSS</a> · <a href="/sitemap.xml">站点地图</a></span>
        <span>© {new Date().getFullYear()} / STILL GROWING</span>
      </div>
    </footer>
  </div>;
}
