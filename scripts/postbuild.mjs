import { copyFile, mkdir, writeFile } from "node:fs/promises";

const routes = ["poems", "essays", "photography", "movement", "research"];

for (const route of routes) {
  await mkdir(`dist/${route}`, { recursive: true });
  await copyFile("dist/index.html", `dist/${route}/index.html`);
}

await copyFile("dist/index.html", "dist/404.html");
await writeFile("dist/.nojekyll", "");
