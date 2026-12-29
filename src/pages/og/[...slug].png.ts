import type { APIRoute } from "astro";
import { shareImage, shareSlugs } from "../../share";

export const getStaticPaths = async () => (await shareSlugs()).map((slug) => ({ params: { slug } }));

export const GET: APIRoute = async ({ params }) =>
  new Response(new Uint8Array(await shareImage(params.slug!)), { headers: { "Content-Type": "image/png" } });
