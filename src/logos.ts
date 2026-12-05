import type { ImageMetadata } from "astro";

// Logos live in src/assets/logos/<id>.(webp|png|jpg); an entry without one shows its section emoji.
const logos = import.meta.glob<{ default: ImageMetadata }>("./assets/logos/*.{webp,png,jpg,jpeg}", { eager: true });
const byId = new Map(
  Object.entries(logos).map(([path, mod]) => [path.split("/").pop()!.replace(/\.\w+$/, ""), mod.default]),
);

export function logoFor(id: string): ImageMetadata | undefined {
  return byId.get(id);
}
