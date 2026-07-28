import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const siteUrl = "https://qianyue1729.github.io";
const folderByKind = {
  poem: "poems",
  essay: "essays",
  photography: "photography",
  movement: "movement",
  research: "research",
};
const sectionMeta = {
  poems: {
    title: "诗",
    description: "未迟写下的诗：让一件事物在被解释之前，多停留一会儿。",
  },
  essays: {
    title: "随笔",
    description: "未迟的随笔与行旅：记录观看、远行、历史与身体。",
  },
  photography: {
    title: "摄影",
    description: "未迟的摄影档案：保存让人停下来的光线、距离和沉默。",
  },
  movement: {
    title: "身体",
    description: "未迟的身体与训练记录：用脚步丈量看不见的生长。",
  },
  research: {
    title: "研究",
    description: "未迟的研究记录：公开方向、阶段判断与仍待回答的问题。",
  },
  topics: {
    title: "专题小径",
    description: "沿专题小径，阅读彼此照应的诗、随笔与影像。",
  },
};

const items = JSON.parse(await readFile(".content-manifest.json", "utf8"));
const baseHtml = await readFile("dist/index.html", "utf8");
const topics = new Map();
for (const item of items.filter((entry) => entry.topic && entry.topicSlug)) {
  const topic = topics.get(item.topicSlug) ?? { title: item.topic, items: [] };
  topic.items.push(item);
  topics.set(item.topicSlug, topic);
}

const sectionRoutes = Object.keys(sectionMeta).filter((route) =>
  route === "topics" || items.some((item) => folderByKind[item.kind] === route),
);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function itemPath(item) {
  return `/${folderByKind[item.kind]}/${item.slug}/`;
}

function absoluteUrl(path) {
  return `${siteUrl}${path}`;
}

function summary(item, length = 160) {
  const text = (item.excerpt || item.body).replace(/\s+/g, " ").trim();
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

function latestDate(entries) {
  return entries.reduce((latest, item) => item.date > latest ? item.date : latest, "");
}

function pageHtml({ title, description, path, image = "/og.png", type = "website" }) {
  const fullTitle = title === "未迟 · 纸上花园" ? title : `${title} · 未迟`;
  const url = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);
  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${type}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${escapeHtml(url)}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${escapeHtml(url)}" />`);
}

async function writeRoute(path, html = baseHtml) {
  const cleanPath = path.replace(/^\/|\/$/g, "");
  const directory = cleanPath ? `dist/${cleanPath}` : "dist";
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html, "utf8");
}

for (const route of sectionRoutes) {
  const path = `/${route}/`;
  await writeRoute(path, pageHtml({ ...sectionMeta[route], path }));
}

for (const item of items) {
  const path = itemPath(item);
  await writeRoute(path, pageHtml({
    title: item.title,
    description: summary(item),
    path,
    image: item.image || "/og.png",
    type: "article",
  }));
}

for (const [slug, topic] of topics) {
  const path = `/topics/${slug}/`;
  await writeRoute(path, pageHtml({
    title: `${topic.title} · 专题小径`,
    description: `沿着“${topic.title}”这条小径，阅读相互照应的诗、随笔与影像。`,
    path,
    image: topic.items.find((item) => item.image)?.image || "/og.png",
  }));
}

const newestDate = latestDate(items);
const sitemapEntries = [
  { path: "/", lastmod: newestDate },
  ...sectionRoutes.map((route) => ({
    path: `/${route}/`,
    lastmod: route === "topics"
      ? newestDate
      : latestDate(items.filter((item) => folderByKind[item.kind] === route)),
  })),
  ...items.map((item) => ({ path: itemPath(item), lastmod: item.date })),
  ...Array.from(topics, ([slug, topic]) => ({
    path: `/topics/${slug}/`,
    lastmod: latestDate(topic.items),
  })),
];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.map(({ path, lastmod }) =>
    `  <url><loc>${escapeHtml(absoluteUrl(path))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
  ),
  "</urlset>",
  "",
].join("\n");
await writeFile("dist/sitemap.xml", sitemap, "utf8");

const feedItems = [...items].sort((a, b) => b.date.localeCompare(a.date));
const rssItems = feedItems.map((item) => {
  const url = absoluteUrl(itemPath(item));
  const description = summary(item, 240);
  return [
    "    <item>",
    `      <title>${escapeHtml(item.title)}</title>`,
    `      <link>${escapeHtml(url)}</link>`,
    `      <guid isPermaLink="true">${escapeHtml(url)}</guid>`,
    `      <pubDate>${new Date(`${item.date}T00:00:00Z`).toUTCString()}</pubDate>`,
    `      <description>${escapeHtml(description)}</description>`,
    ...item.tags.map((tag) => `      <category>${escapeHtml(tag)}</category>`),
    "    </item>",
  ].join("\n");
}).join("\n");
const rss = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  "  <channel>",
  "    <title>未迟 · 纸上花园</title>",
  `    <link>${siteUrl}/</link>`,
  "    <description>诗、随笔、摄影，以及仍在形成中的问题。</description>",
  "    <language>zh-CN</language>",
  `    <lastBuildDate>${new Date(`${newestDate}T00:00:00Z`).toUTCString()}</lastBuildDate>`,
  `    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />`,
  rssItems,
  "  </channel>",
  "</rss>",
  "",
].join("\n");
await writeFile("dist/rss.xml", rss, "utf8");
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`, "utf8");

await copyFile("dist/index.html", "dist/404.html");
await writeFile("dist/.nojekyll", "");
