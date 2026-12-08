import Link from "next/link";
import type { Metadata } from "next";
import { contentHistory, getContent, revision } from "@/lib/content";
import { login, logout } from "./actions";
import { adminPassword, isAdmin } from "./auth";
import { listArticleImages } from "@/lib/article-media";
import { Editor } from "./editor";
import { cmsDatabase } from "@/lib/cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "@/lib/storage-runtime";
import { recordVisit, visitHistory } from "@/lib/visit-counts";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quản trị nội dung", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const authorized = await isAdmin();
  const configured = Boolean(adminPassword());
  const { error } = await searchParams;
  const content = authorized ? await getContent() : undefined;

  if (content) {
    const [visits, days, history, media] = await Promise.all([recordVisit(false).catch(() => null), visitHistory().catch(() => []), contentHistory().catch(() => []), listArticleImages().catch(() => [])]);
    return <>
      {isWorkerRuntime() && !cmsDatabase() && <p className="bg-amber-100 px-5 py-3 text-amber-950" role="status">{persistentStorageRequired}</p>}
      <Editor initial={content} initialRevision={revision(content)} visits={visits} days={days} initialHistory={history} initialMedia={media} logout={logout} />
    </>;
  }

  return <main className={styles.login}><section className={styles.loginCard}>
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-emerald-950 px-6 py-8 text-white shadow-lg">
      <h1 className="text-3xl font-bold">Quản trị nội dung</h1>
      <Link href="/" className="rounded-full bg-white/10 px-4 py-2 underline transition-colors hover:bg-white/20">Xem website</Link>
    </header>
    {configured ? <form action={login} className="grid max-w-sm gap-4">
      <label className="grid gap-1">Mật khẩu quản trị<input type="password" name="password" autoComplete="current-password" required className="rounded border p-2" /></label>
      {error && <p role="alert" className="text-red-700">Mật khẩu không đúng.</p>}
      <button className="rounded bg-emerald-900 px-4 py-2 text-white">Đăng nhập</button>
    </form> : <p>Đặt biến môi trường <code>ADMIN_PASSWORD</code> với ít nhất 12 ký tự rồi khởi động lại máy chủ.</p>}
  </section></main>;
}
