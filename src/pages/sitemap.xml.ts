import type { APIRoute } from "astro";
import { getPosts } from "../lib/blog";

// Sitemap generado en cada build: incluye automáticamente las entradas nuevas del blog
export const GET: APIRoute = async ({ site }) => {
  const base = site!.href.replace(/\/$/, "");
  const posts = await getPosts();
  const today = new Date().toISOString().slice(0, 10);
  const newest = posts[0]?.data.pubDate.toISOString().slice(0, 10) ?? today;

  const urls = [
    { loc: `${base}/`, lastmod: today, priority: "1.0", extra: `\n    <image:image><image:loc>${base}/fotorichard_1.jpg</image:loc></image:image>` },
    { loc: `${base}/blog/`, lastmod: newest, priority: "0.8", extra: "" },
    ...posts.map((p) => ({
      loc: `${base}/blog/${p.id}/`,
      lastmod: (p.data.updatedDate ?? p.data.pubDate).toISOString().slice(0, 10),
      priority: "0.7",
      extra: "",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>${u.extra}\n  </url>`)
  .join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
