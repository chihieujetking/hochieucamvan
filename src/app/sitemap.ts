import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { publishedGuides } from "@/lib/guide-order";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site, guides } = await getContent();
  const publicPages = ["/", "/blog"].map((pathname) => ({ url: new URL(pathname, site.publicUrl).href }));
  const articles = publishedGuides(guides).map(({ slug, sections }) => {
    const images = new Set(sections.flatMap(({ images }) => (images ?? [])
      .map(({ src }) => src)
      .filter((src) => /^\/(?![\/\\])[^\s\\]+$/.test(src))
      .map((src) => new URL(src, site.publicUrl).href)));
    return {
      url: new URL("/blog/" + slug, site.publicUrl).href,
      ...(images.size ? { images: [...images].slice(0, 1000) } : {}),
    };
  });
  return [...publicPages, ...articles];
}
