import { readFile } from "node:fs/promises";

const posts = JSON.parse(await readFile(new URL("../public/api/blog-posts.json", import.meta.url), "utf8"));
const slugs = new Set();

for (const { slug, content } of posts) {
  if (typeof content !== "string" || !content.trim()) continue;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`Invalid or duplicate published blog slug: ${slug}`);
  }
  slugs.add(slug);
}

const redirects = await readFile(new URL("../public/_redirects", import.meta.url), "utf8");
const remaining = new Set([...slugs].map((slug) => `/blog/${slug}`));
for (const line of redirects.split(/\r?\n/)) {
  const fields = line.trim().split(/\s+/);
  const [route, destination, status] = fields;
  if (!route.startsWith("/blog/")) continue;
  if (fields.length !== 3 || destination !== "/index.html" || status !== "200" || !remaining.delete(route)) {
    throw new Error(`Unexpected or duplicate blog rewrite: ${line}`);
  }
}
if (remaining.size) {
  throw new Error(`Add the missing article rewrites to public/_redirects: ${[...remaining].join(", ")}`);
}
