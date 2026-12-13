import type { APIRoute } from "astro";
import base from "../data/llms-base.md?raw";
import { getPosts } from "../lib/blog";

// llms.txt para agentes de IA: perfil fijo + lista del blog generada en cada build
export const GET: APIRoute = async ({ site }) => {
  const url = site!.href.replace(/\/$/, "");
  const posts = await getPosts();
  const blog = posts.length
    ? `\n## Blog\n\n${posts.map((p) => `- [${p.data.title}](${url}/blog/${p.id}/): ${p.data.description}`).join("\n")}\n`
    : "";
  const body = base.replace("\n## Contacto", `${blog}\n## Reseñas\n\n- Reseñas de clientes en Google: ${url}/#resenas\n\n## Contacto`);
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
