import { readArticleImage } from "@/lib/article-media";

export async function GET(_: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const file = await readArticleImage(image);
  if (!file) return new Response(null, { status: 404 });
  return new Response(file.bytes, { headers: {
    "Content-Type": file.type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
  } });
}
