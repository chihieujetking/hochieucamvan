import Link from "next/link";
import type { Metadata } from "next";
import { getContent, revision } from "@/lib/content";
import { login, logout } from "./actions";
import { adminPassword, isAdmin } from "./auth";
import { Editor } from "./editor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quản trị nội dung", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const authorized = await isAdmin();
  const configured = Boolean(adminPassword());
  const { error } = await searchParams;
  const content = authorized ? await getContent() : undefined;

  return <main className="mx-auto grid max-w-5xl gap-5 px-5 py-10">
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-emerald-950 px-6 py-8 text-white shadow-lg">
      <h1 className="text-3xl font-bold">Quản trị nội dung</h1>
      <Link href="/" className="rounded-full bg-white/10 px-4 py-2 underline transition-colors hover:bg-white/20">Xem website</Link>
    </header>
    {content ? <>
      <form action={logout}><button className="underline">Đăng xuất</button></form>
      <Editor initial={content} initialRevision={revision(content)} />
    </> : configured ? <form action={login} className="grid max-w-sm gap-4">
      <label className="grid gap-1">Mật khẩu quản trị<input type="password" name="password" autoComplete="current-password" required className="rounded border p-2" /></label>
      {error && <p role="alert" className="text-red-700">Mật khẩu không đúng.</p>}
      <button className="rounded bg-emerald-900 px-4 py-2 text-white">Đăng nhập</button>
    </form> : <p>Đặt biến môi trường <code>ADMIN_PASSWORD</code> với ít nhất 12 ký tự rồi khởi động lại máy chủ.</p>}
  </main>;
}
