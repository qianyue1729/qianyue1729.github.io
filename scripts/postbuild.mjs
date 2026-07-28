import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const siteUrl = "https://qianyue1729.github.io";
const sectionRoutes = ["poems", "essays", "photography", "movement", "research", "topics"];
const folderByKind = {
  poem: "poems",
  essay: "essays",
  photography: "photography",
  movement: "movement",
  research: "research",
};

const items = JSON.parse(await readFile(".content-manifest.json", "utf8"));
const baseHtml = await readFile("dist/index.html", "utf8");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function pageHtml({ title, description, path, image = "/og.png" }) {
  const fullTitle = title === "未迟 · 纸上花园" ? title : `${title} · 未迟`;
  const url = `${siteUrl}${path}`;
  const imageUrl = image.startsWith("http") ? image : `${siteUrl}${image}`;
  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${escapeHtml(url)}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`)
    .replace("</head>", `    <link rel="canonical" href="${escapeHtml(url)}" />\n  </head>`);
}

async function writeRoute(path, html = baseHtml) {
  const cleanPath = path.replace(/^\/|\/$/g, "");
  const directory = cleanPath ? `dist/${cleanPath}` : "dist";
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, html, "utf8");
}

for (const route of sectionRoutes) {
  await writeRoute(`/${route}/`);
}

for (const item of items) {
  const folder = folderByKind[item.kind];
  const path = `/${folder}/${item.slug}/`;
  await writeRoute(path, pageHtml({
    title: item.title,
    description: item.excerpt || item.body.slice(0, 120),
    path,
    image: item.image || "/og.png",
  }));
}

const topics = new Map();
for (const item of items.filter((entry) => entry.topic && entry.topicSlug)) {
  if (!topics.has(item.topicSlug)) topics.set(item.topicSlug, item.topic);
}

for (const [slug, title] of topics) {
  const path = `/topics/${slug}/`;
  await writeRoute(path, pageHtml({
    title: `${title} · 专题小径`,
    description: `沿着“${title}”这条小径，阅读相互照应的诗、随笔与影像。`,
    path,
  }));
}

await copyFile("dist/index.html", "dist/404.html");
await writeFile("dist/.nojekyll", "");
