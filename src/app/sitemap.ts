import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { publishedGuides } from "@/lib/guide-order";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site, guides } = await getContent();
  return ["/", "/blog", ...publishedGuides(guides).map(({ slug }) => "/blog/" + slug)]
    .map((pathname) => ({ url: new URL(pathname, site.publicUrl).href }));
}
