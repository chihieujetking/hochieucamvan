"use client";

import { useState } from "react";
import type { Guide } from "@/app/blog/guides";
import { readTrendsCsv, trendCoverage } from "./trends-data";
import styles from "./admin.module.css";

type SeoDraft = Pick<Guide, "seoTitle" | "seoDescription">;
const formatter = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1, signDisplay: "exceptZero" });

export function KeywordTrends({ article, onEdit }: { article: Guide; onEdit: (draft: SeoDraft) => void }) {
  const [results, setResults] = useState<ReturnType<typeof readTrendsCsv>>([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<(Required<SeoDraft> & { term: string }) | null>(null);
  const selectedCoverage = draft ? trendCoverage(article, draft.term) : undefined;
  const explore = "https://trends.google.com/trends/explore?geo=VN&date=today%203-m&q=" + encodeURIComponent(article.topic === "CCCD" ? "căn cước" : "hộ chiếu");
  return <section className={styles.card}>
    <h2>Gợi ý chỉnh bài theo Google Trends</h2>
    <p>Tải CSV từ biểu đồ <strong>Mức độ quan tâm theo thời gian</strong>. So sánh các cụm trong cùng một biểu đồ với cùng khu vực và khoảng thời gian.</p>
    <div className={styles.actions}><a className={styles.outline} href={explore} target="_blank" rel="noreferrer">Mở Google Trends tại Việt Nam</a></div>
    <label>Tệp CSV từ Google Trends <input type="file" accept=".csv,text/csv" onChange={async (event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) return;
      setResults([]);
      setDraft(null);
      setError("");
      try {
        if (file.size > 512 * 1024) throw new Error("Chọn tệp CSV tối đa 512 KB.");
        setResults(readTrendsCsv(await file.text()));
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : "Không đọc được dữ liệu xu hướng.");
      }
    }} /></label>
    {error && <p role="alert">{error}</p>}
    {results.length > 0 && <>
      <p>So sánh {results[0].size} mốc cuối với {results[0].size} mốc liền trước. Chỉ số 0–100 đo mức quan tâm tương đối. Mốc cuối có thể chưa đủ dữ liệu.</p>
      <div className={styles.analyticsTable}><table className={styles.dataTable}>
        <thead><tr><th scope="col">Từ khóa</th><th scope="col">Chỉ số gần đây</th><th scope="col">Chênh lệch điểm</th><th scope="col">Độ phủ trong bài</th><th scope="col">Chỉnh bài</th></tr></thead>
        <tbody>{results.map(({ term, recent, change }, index) => {
          const coverage = trendCoverage(article, term);
          return <tr key={index}>
            <th scope="row">{term}</th><td>{formatter.format(recent).replace(/^\+/, "")}</td><td>{formatter.format(change)}</td>
            <td>{coverage && (coverage.title || coverage.description || coverage.body) ? `Tiêu đề ${coverage.title} · Mô tả ${coverage.description} · Nội dung ${coverage.body}` : "Chưa xuất hiện"}</td>
            <td><button className={styles.outline} type="button" onClick={() => setDraft({ term, seoTitle: article.seoTitle || article.title, seoDescription: article.seoDescription || article.description })}>Soạn chỉnh sửa</button></td>
          </tr>;
        })}</tbody>
      </table></div>
    </>}
    {draft && <div className={styles.card}>
      <h3>Chỉnh SEO cho cụm “{draft.term}”</h3>
      <ul className="list-disc space-y-1 pl-5">
        <li>{selectedCoverage?.title ? "Tiêu đề SEO đã có cụm từ. Có thể giữ tiêu đề nếu mô tả đúng nội dung." : "Nếu phù hợp với chủ đề bài, cân nhắc đưa cụm từ vào tiêu đề SEO."}</li>
        <li>{selectedCoverage?.description ? "Mô tả SEO đã có cụm từ. Kiểm tra xem đoạn mô tả có nêu rõ người đọc sẽ biết được gì." : "Trong mô tả SEO, nêu câu hỏi mà cụm từ đại diện và câu trả lời bài viết sẽ cung cấp."}</li>
        <li>{selectedCoverage?.body ? "Bài đã đề cập cụm từ. Đọc lại mục liên quan trước khi bổ sung để tránh lặp." : "Nếu bài chưa trả lời ý định tìm kiếm này, bổ sung một đề mục hoặc câu hỏi thường gặp trong trình sửa bài."}</li>
      </ul>
      <label>Tiêu đề SEO <input value={draft.seoTitle} maxLength={160} onChange={(event) => setDraft({ ...draft, seoTitle: event.target.value })} /></label>
      <label>Mô tả SEO <textarea rows={3} value={draft.seoDescription} maxLength={320} onChange={(event) => setDraft({ ...draft, seoDescription: event.target.value })} /></label>
      <button className={styles.primary} type="button" onClick={() => onEdit({ seoTitle: draft.seoTitle.trim(), seoDescription: draft.seoDescription.trim() })}>Đưa vào trình sửa bài</button>
    </div>}
  </section>;
}
