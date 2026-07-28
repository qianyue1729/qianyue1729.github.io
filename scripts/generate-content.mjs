import { readdir, readFile, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { parse as parseYaml } from "yaml";

const root = resolve("content");
const output = resolve("src/generated-content.ts");
const manifestOutput = resolve(".content-manifest.json");
const kinds = ["poem", "essay", "photography", "movement", "research"];
const folders = {
  poem: "poems",
  essay: "essays",
  photography: "photography",
  movement: "movement",
  research: "research",
};

function splitMarkdown(raw, file) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: 缺少由 --- 包围的 YAML 信息区`);
  return { data: parseYaml(match[1]) ?? {}, body: match[2].trim() };
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function stringList(value) {
  return Array.isArray(value) ? value.map(String).map((item) => item.trim()).filter(Boolean) : [];
}

function excerptFrom(body) {
  return body
    .split(/\r?\n\r?\n/)
    .map((part) => part.replace(/^#+\s*/gm, "").trim())
    .find(Boolean)
    ?.slice(0, 180) ?? "";
}

function validate(item, file) {
  if (!item.title) throw new Error(`${file}: title 不能为空`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || Number.isNaN(Date.parse(`${item.date}T00:00:00Z`))) {
    throw new Error(`${file}: date 必须使用 YYYY-MM-DD`);
  }
  if (item.kind === "photography" && !item.image) throw new Error(`${file}: 摄影内容必须填写 image`);
  if (item.kind !== "photography" && !item.body) throw new Error(`${file}: 正文不能为空`);
  if (item.progress !== null && (item.progress < 0 || item.progress > 100)) {
    throw new Error(`${file}: progress 必须在 0 到 100 之间`);
  }
}

const items = [];

for (const kind of kinds) {
  const folder = join(root, folders[kind]);
  const names = await readdir(folder);
  for (const name of names.filter((entry) => entry.endsWith(".md") && entry.toLowerCase() !== "readme.md")) {
    const file = join(folder, name);
    const { data, body } = splitMarkdown(await readFile(file, "utf8"), file);
    if (data.draft === true) continue;
    const date = text(data.date);
    const item = {
      kind,
      title: text(data.title),
      slug: text(data.slug) || basename(name, ".md"),
      date,
      body,
      excerpt: text(data.excerpt) || excerptFrom(body),
      featured: data.featured === true,
      tags: stringList(data.tags),
      image: text(data.image),
      alt: text(data.alt),
      location: text(data.location),
      time: text(data.time),
      category: text(data.category),
      readTime: text(data.readTime),
      distance: text(data.distance),
      pace: text(data.pace),
      heartRate: text(data.heartRate),
      status: text(data.status),
      progress: data.progress === undefined || data.progress === null || data.progress === "" ? null : Number(data.progress),
      question: text(data.question),
      topic: text(data.topic),
      topicSlug: text(data.topicSlug),
    };
    validate(item, file);
    items.push(item);
  }
}

items.sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "zh-CN"));

const source = `// 此文件由 scripts/generate-content.mjs 自动生成，请勿手工编辑。\n\nexport type ContentKind = "poem" | "essay" | "photography" | "movement" | "research";\n\nexport type ContentItem = {\n  kind: ContentKind;\n  title: string;\n  slug: string;\n  date: string;\n  body: string;\n  excerpt: string;\n  featured: boolean;\n  tags: string[];\n  image: string;\n  alt: string;\n  location: string;\n  time: string;\n  category: string;\n  readTime: string;\n  distance: string;\n  pace: string;\n  heartRate: string;\n  status: string;\n  progress: number | null;\n  question: string;\n  topic: string;\n  topicSlug: string;\n};\n\nexport const contentItems: ContentItem[] = ${JSON.stringify(items, null, 2)};\n`;

await writeFile(output, source, "utf8");
await writeFile(manifestOutput, JSON.stringify(items, null, 2), "utf8");
console.log(`Generated ${items.length} published content item(s).`);
