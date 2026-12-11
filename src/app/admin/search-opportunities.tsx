"use client";

import { useEffect, useState } from "react";
import type { Guide } from "@/app/blog/guides";
import type { searchPerformance } from "@/lib/search-console";
import { articleKeywords } from "./article-keywords";
import styles from "./admin.module.css";

type Report = Awaited<ReturnType<typeof searchPerformance>>;
type SeoDraft = Pick<Guide, "seoTitle" | "seoDescription">;
const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function SearchOpportunities({ article, onEdit }: { article: Guide; onEdit: (draft: SeoDraft) => void }) {
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [term, setTerm] = useState("");
  const [draft, setDraft] = useState({ seoTitle: "", seoDescription: "" });
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/admin/search-performance", { cache: "no-store", signal: controller.signal });
        const data = await response.json() as Report | { error: string };
        if ("error" in data) throw new Error(data.error);
        if (!controller.signal.aborted) { setReport(data); setError(""); }
      } catch (error) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Chưa tải được dữ liệu Google.");
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60 * 60 * 1000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [attempt]);

  const path = "/blog/" + article.slug;
  const pathMatches = (url: string) => URL.canParse(url) && new URL(url).pathname.replace(/\/$/, "") === path;
  const prior = new Map(report?.status === "ready" ? report.previous.filter(({ keys }) => pathMatches(keys[0])).map((row) => [row.keys[1], row]) : []);
  const rows = report?.status === "ready" ? report.current.filter(({ keys }) => pathMatches(keys[0])).sort((a, b) => b.impressions - a.impressions).slice(0, 20) : [];
  const audit = [
    { label: "Tiêu đề SEO riêng", value: article.seoTitle?.trim() },
    { label: "Mô tả SEO riêng", value: article.seoDescription?.trim() },
    { label: "Đề mục có tiêu đề", value: article.sections.some(({ title }) => title.trim()) },
    { label: "Có nguồn tham khảo", value: article.sources.length > 0 },
  ];
  return <section className={styles.card}>
    <h2>Cơ hội từ Google Search Console</h2>
    <p>Dữ liệu truy vấn tự tải khi mở báo cáo và làm mới mỗi giờ khi báo cáo đang mở. So sánh hai kỳ 28 ngày.</p>
    {!report && !error && <p role="status">Đang đọc dữ liệu tìm kiếm…</p>}
    {error && <div className={styles.actions}><p role="alert">{error}</p><button type="button" className={styles.outline} onClick={() => setAttempt((value) => value + 1)}>Thử lại</button></div>}
    {report?.status === "unconfigured" && <p>Chưa kết nối Search Console. Các kiểm tra nội dung bên dưới vẫn tự cập nhật theo bài đang chọn.</p>}
    {report?.status === "ready" && <>
      <p>{report.start} → {report.end} · Đồng bộ {new Date(report.updated).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p>
      {!rows.length && <p>Chưa có truy vấn cho bài này trong các dòng Google trả về.</p>}
      {rows.length > 0 && <div className={styles.analyticsTable}><table className={styles.dataTable}>
        <thead><tr><th>Truy vấn</th><th>Hiển thị</th><th>Nhấp</th><th>CTR</th><th>Vị trí TB</th><th>Đổi lượt hiển thị</th><th>Gợi ý</th></tr></thead>
        <tbody>{rows.map((row) => {
          const query = row.keys[1];
          const earlier = prior.get(query);
          const coverage = articleKeywords(article, query.replace(/[,\n]/g, " "))[0];
          const advice = !coverage?.title ? "Kiểm tra độ khớp tiêu đề" : !coverage.description ? "Rà soát mô tả SEO" : !coverage.body ? "Xem lại phần nội dung trả lời" : "Theo dõi hiệu suất";
          return <tr key={query}><th scope="row">{query}</th><td>{format.format(row.impressions)}</td><td>{format.format(row.clicks)}</td><td>{format.format(row.ctr * 100)}%</td><td>{format.format(row.position)}</td><td>{earlier ? format.format(row.impressions - earlier.impressions) : "—"}</td>
            <td><button type="button" className={styles.outline} onClick={() => { setTerm(query); setDraft({ seoTitle: article.seoTitle || article.title, seoDescription: article.seoDescription || article.description }); }}>{advice}</button></td></tr>;
        })}</tbody>
      </table></div>}
      <small>Google trả tối đa 1.000 dòng truy vấn/trang mỗi kỳ. Dấu — nghĩa là truy vấn vắng trong dữ liệu kỳ trước.</small>
    </>}
    <h3>Kiểm tra nội dung tự động</h3>
    <ul className="list-disc pl-5">{audit.map(({ label, value }) => <li key={label}>{label} · {value ? "Đã có" : "Có thể bổ sung"}</li>)}</ul>
    {term && <div className={styles.card}>
      <h3>Soạn SEO cho “{term}”</h3>
      <label>Tiêu đề SEO <input maxLength={160} value={draft.seoTitle} onChange={(event) => setDraft({ ...draft, seoTitle: event.target.value })} /></label>
      <label>Mô tả SEO <textarea maxLength={320} rows={3} value={draft.seoDescription} onChange={(event) => setDraft({ ...draft, seoDescription: event.target.value })} /></label>
      <button type="button" className={styles.primary} onClick={() => onEdit(draft)}>Đưa vào trình sửa bài</button>
    </div>}
  </section>;
}
