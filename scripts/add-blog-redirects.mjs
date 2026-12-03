import { appendFile, readFile } from "node:fs/promises";

const posts = JSON.parse(await readFile(new URL("../public/api/blog-posts.json", import.meta.url), "utf8"));
const slugs = new Set();

for (const { slug, content } of posts) {
  if (typeof content !== "string" || !content.trim()) continue;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`Invalid or duplicate published blog slug: ${slug}`);
  }
  slugs.add(slug);
}

const rules = [...slugs].map((slug) => `/blog/${slug}  /index.html  200`);
if (rules.length) {
  await appendFile(new URL("../dist/_redirects", import.meta.url), rules.join("\n") + "\n");
}
