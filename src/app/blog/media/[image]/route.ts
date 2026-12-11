import { isAdmin } from "@/app/admin/auth";
import { getContent } from "@/lib/content";
import { feedbackImagePath, readArticleImage } from "@/lib/article-media";

export async function GET(_: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const url = "/blog/media/" + image;
  const review = feedbackImagePath.test(url);
  if (review && !await isAdmin()) {
    const { site } = await getContent();
    if (!site.feedback.some((entry) => entry.image === url && entry.status === "approved" && !entry.sample)) {
      return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    }
  }
  const file = await readArticleImage(image);
  if (!file) return new Response(null, { status: 404 });
  return new Response(file.bytes, { headers: {
    "Content-Type": file.type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": review ? "private, no-store" : "public, max-age=31536000, immutable",
  } });
}
