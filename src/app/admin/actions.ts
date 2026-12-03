"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { contentHistory, recoverRevision, saveContent } from "@/lib/content";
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
