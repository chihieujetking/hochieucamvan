import { cmsDatabase } from "@/lib/cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "@/lib/storage-runtime";
import { isAdmin } from "../auth";
import { imageLimit, storeArticleImage } from "@/lib/article-media";

export async function POST(request: Request) {
  if (!await isAdmin()) return Response.json({ error: "Cần đăng nhập quản trị." }, { status: 401 });

  if (isWorkerRuntime() && !cmsDatabase()) return Response.json({ error: persistentStorageRequired }, { status: 503 });

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host || (origin !== "https://" + host && origin !== "http://" + host)) return Response.json({ error: "Nguồn yêu cầu không hợp lệ." }, { status: 403 });
  const size = Number(request.headers.get("content-length"));
  if (size > imageLimit + 65536) return Response.json({ error: "Ảnh tối đa 8 MB." }, { status: 413 });

  try {
    const file = (await request.formData()).get("image");
    const src = file instanceof File ? await storeArticleImage(file) : undefined;
    if (!src) return Response.json({ error: "Chọn ảnh JPG, PNG hoặc WebP dưới 8 MB." }, { status: 400 });
    return Response.json({ src });
  } catch {
    return Response.json({ error: "Chưa tải được ảnh. Hãy kiểm tra nơi lưu trữ hoặc thử lại." }, { status: 500 });
  }
}
