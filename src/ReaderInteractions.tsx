"use client";

import { useEffect, useMemo, useState } from "react";
import { contentItems, type ContentItem, type ContentKind } from "./generated-content";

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
  movement: "身体",
  research: "研究",
};

const leafNamespace = "qianyue1729.github.io";

function itemKey(item: ContentItem) {
  return `${item.kind}:${item.slug}`;
}

function itemHref(item: ContentItem) {
  return `/${folders[item.kind]}/${item.slug}/`;
}

function leafStorageKey(item: ContentItem) {
  return `garden-leaf:${itemKey(item)}`;
}

function leafUrl(item: ContentItem, readOnly: boolean) {
  const key = encodeURIComponent(`${item.kind}-${item.slug}`);
  const query = new URLSearchParams({ unique: "true", behavior: "vote" });
  if (readOnly) query.set("readOnly", "true");
  return `https://counterapi.com/api/${leafNamespace}/leaf/${key}?${query}`;
}

function defaultQuote(item: ContentItem) {
  return (item.excerpt || item.body || item.title)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean) || item.title;
}

function selectedQuote(item: ContentItem) {
  const selection = window.getSelection();
  const anchor = selection?.anchorNode;
  const element = anchor instanceof Element ? anchor : anchor?.parentElement;
  const withinContent = element?.closest(".content-poem, .content-prose");
  const text = withinContent ? selection?.toString().replace(/\s+/g, " ").trim() : "";
  if (!text) return defaultQuote(item);
  return text.length > 280 ? `${text.slice(0, 279)}…` : text;
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

export function ReaderInteractions({
  item,
  saved,
  onToggleSave,
}: {
  item: ContentItem;
  saved: boolean;
  onToggleSave: (item: ContentItem) => void;
}) {
  const [leafCount, setLeafCount] = useState<number | null>(null);
  const [leafed, setLeafed] = useState(() => {
    try {
      return localStorage.getItem(leafStorageKey(item)) === "1";
    } catch {
      return false;
    }
  });
  const [leafLoading, setLeafLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(leafUrl(item, true), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      referrerPolicy: "no-referrer",
    })
      .then((response) => {
        if (!response.ok) throw new Error("leaf count unavailable");
        return response.json() as Promise<{ value?: unknown }>;
      })
      .then((data) => {
        if (typeof data.value === "number" && Number.isFinite(data.value)) setLeafCount(data.value);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) setLeafCount(null);
      });
    return () => controller.abort();
  }, [item]);

  const quotePayload = () => {
    const quote = selectedQuote(item);
    return `“${quote}”\n——未迟《${item.title}》\n${location.href}`;
  };

  const copyQuote = async () => {
    try {
      await copyText(quotePayload());
      setMessage("这句话已经夹进你的剪贴板。");
    } catch {
      setMessage("暂时没能摘下这句话，请手动复制。");
    }
  };

  const sharePage = async () => {
    const quote = selectedQuote(item);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${item.title} · 未迟`, text: `“${quote}”`, url: location.href });
        setMessage("这一页已经交给风，去往你选择的地方。");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setMessage("分享没有完成，你可以稍后再试。");
      }
      return;
    }
    try {
      await copyText(`${item.title} · 未迟\n${location.href}`);
      setMessage("当前浏览器不支持直接分享，链接已经复制。");
    } catch {
      setMessage("暂时没能复制链接，请使用浏览器的分享功能。");
    }
  };

  const leaveLeaf = async () => {
    if (leafed || leafLoading) return;
    setLeafLoading(true);
    setMessage("");
    try {
      const response = await fetch(leafUrl(item, false), {
        headers: { Accept: "application/json" },
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error("leaf response unavailable");
      const data = await response.json() as { value?: unknown };
      if (typeof data.value === "number" && Number.isFinite(data.value)) setLeafCount(data.value);
      try {
        localStorage.setItem(leafStorageKey(item), "1");
      } catch {
        // The shared leaf still succeeds when device storage is unavailable.
      }
      setLeafed(true);
      setMessage("你的叶片已经落在这一页。");
    } catch {
      setMessage("叶片暂时没有落下，请稍后再试。");
    } finally {
      setLeafLoading(false);
    }
  };

  return <section className="reader-interactions" aria-label="读者互动">
    <header>
      <p className="eyebrow">READER'S TRACE · 读者的痕迹</p>
      <h2>在这一页停留</h2>
      <p>选中正文中的一句，再把它摘下；也可以把整页收进自己的纸签。</p>
    </header>

    <div className="reader-actions">
      <button type="button" onClick={copyQuote}><span>引</span><strong>摘下这一句</strong></button>
      <button type="button" className={saved ? "active" : ""} aria-pressed={saved} onClick={() => {
        onToggleSave(item);
        setMessage(saved ? "这页已经从纸签中取下。" : "这页已经收进你的纸签。");
      }}><span>笺</span><strong>{saved ? "已收进纸签" : "收进纸签"}</strong></button>
      <button type="button" onClick={sharePage}><span>送</span><strong>分享这一页</strong></button>
    </div>

    <div className="leaf-response">
      <div>
        <span className={leafed ? "leaf-mark active" : "leaf-mark"}>叶</span>
        <p>{leafCount === null
          ? "为这一页留下一枚叶片"
          : leafCount === 0
            ? "还没有叶片落在这里"
            : `这一页已有 ${leafCount} 枚叶片`}</p>
        <small>匿名回应，不公开身份与留言内容</small>
      </div>
      <button type="button" disabled={leafed || leafLoading} aria-pressed={leafed} onClick={leaveLeaf}>
        {leafed ? "已经留下" : leafLoading ? "正在落下…" : "留下一枚叶片"}
      </button>
    </div>

    <p className="interaction-message" aria-live="polite">{message}</p>
  </section>;
}

export function PaperSlipsDrawer({
  open,
  savedKeys,
  onClose,
  onRemove,
}: {
  open: boolean;
  savedKeys: string[];
  onClose: () => void;
  onRemove: (key: string) => void;
}) {
  const savedItems = useMemo(() => savedKeys
    .map((key) => contentItems.find((item) => itemKey(item) === key))
    .filter((item): item is ContentItem => Boolean(item)), [savedKeys]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose, open]);

  if (!open) return null;

  return <div className="paper-slips-backdrop" role="presentation" onClick={onClose}>
    <aside className="paper-slips-drawer" role="dialog" aria-modal="true" aria-label="我的纸签" onClick={(event) => event.stopPropagation()}>
      <header>
        <div><p className="eyebrow">MY PAPER SLIPS</p><h2>我的纸签</h2></div>
        <button type="button" onClick={onClose} aria-label="关闭纸签">×</button>
      </header>

      {savedItems.length === 0
        ? <div className="paper-slips-empty"><span>⌁</span><p>还没有收进来的页面。<br />读到想重返的一页时，夹一枚纸签吧。</p></div>
        : <ol>{savedItems.map((item) => <li key={itemKey(item)}>
          <a href={itemHref(item)}><span>{kindLabels[item.kind]} · {item.date}</span><strong>{item.title}</strong></a>
          <button type="button" onClick={() => onRemove(itemKey(item))} aria-label={`移除纸签：${item.title}`}>取下</button>
        </li>)}</ol>}

      <footer>纸签只保存在当前设备上，不需要登录。</footer>
    </aside>
  </div>;
}
