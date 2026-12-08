"use server";

import { cmsDatabase } from "@/lib/cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "@/lib/storage-runtime";
import { cleanArticleHtml, maxArticleHtml } from "@/lib/article-html";
import { fetchArticle } from "@/lib/article-import";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { contentHistory, getContent, recoverRevision, revision, saveContent } from "@/lib/content";
import { adminPassword, createSession, isAdmin, passwordMatches, sessionCookie, sessionLength } from "./auth";

export async function login(form: FormData) {
  const password = adminPassword();
  const input = form.get("password");
  if (!password || typeof input !== "string" || !passwordMatches(input, password)) redirect("/admin?error=1");

  (await cookies()).set(sessionCookie, createSession(password, Date.now() + sessionLength * 1000), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: sessionLength, path: "/admin",
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).set(sessionCookie, "", { path: "/admin", maxAge: 0 });
  redirect("/admin");
}

export async function save(payload: string, expected: string) {
  if (!await isAdmin()) return { error: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại." };
  if (payload.length > 900000) return { error: "Nội dung vượt quá giới hạn lưu." };

  try {
    const updated = await saveContent(JSON.parse(payload), expected);
    if (!("revision" in updated)) return { error: updated.error };
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    return { revision: updated.revision, history: await contentHistory().catch(() => undefined) };
  } catch (error) {
    console.error("Could not save site content", error);
    return { error: "Không thể lưu. Kiểm tra quyền ghi của thư mục nội dung." };
  }
}

export async function loadRevision(id: string) {
  if (!await isAdmin()) return null;
  return recoverRevision(id).catch(() => null);
}

export async function importArticle(url: string, permission: boolean, expected: string) {
  if (!await isAdmin()) return { error: "Phiên đăng nhập đã hết hạn." };
  if (isWorkerRuntime() && !cmsDatabase()) return { error: persistentStorageRequired };
  if (typeof url !== "string" || typeof permission !== "boolean") return { error: "Đường dẫn không hợp lệ." };
  try {
    const before = await getContent();
    if (revision(before) !== expected) return { error: "Dữ liệu đã thay đổi. Hãy tải lại trang trước khi nhập." };
    const article = await fetchArticle(url, permission);
    const slugBase = article.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/g, "") || "bai-viet";
    let slug = slugBase;
    let suffix = 2;
    while (before.guides.some((guide) => guide.slug === slug)) slug = slugBase + "-" + suffix++;
    const content = { ...before, guides: [...before.guides, { ...article, slug, topic: "Hộ chiếu" as const, status: "draft" as const }] };
    const updated = await saveContent(content, expected);
    if (!("revision" in updated)) return { error: updated.error };
    return { content, revision: updated.revision, hasBody: article.sections.length > 0, history: await contentHistory().catch(() => undefined) };
  } catch (error) {
    return { error: error instanceof Error && !("code" in error)
      ? error.message
      : "Không đọc được trang nguồn. Kiểm tra URL rồi thử lại." };
  }
}

export async function previewArticleHtml(html: string) {
  if (!await isAdmin() || typeof html !== "string" || html.length > maxArticleHtml) return null;
  return cleanArticleHtml(html);
}
