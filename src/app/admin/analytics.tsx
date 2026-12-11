"use client";

import { useState } from "react";
import type { Guide } from "@/app/blog/guides";
import type { VisitDay } from "@/lib/visit-counts";
import { SearchOpportunities } from "./search-opportunities";
import { KeywordTrends } from "./keyword-trends";
import { articleKeywords } from "./article-keywords";
import styles from "./admin.module.css";

const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" });
const sum = (days: VisitDay[]) => days.reduce((total, day) => total + day.total, 0);

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((cell) => {
    const value = String(cell);
    return '"' + (/^[=+@\-\t\r\n]/.test(value) ? "'" : "") + value.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Analytics({ days, guides, onEdit }: { days: VisitDay[]; guides: Guide[]; onEdit: (slug: string, draft: Pick<Guide, "seoTitle" | "seoDescription">) => void }) {
  const [view, setView] = useState<"traffic" | "keywords">("traffic");
  const [period, setPeriod] = useState(30);
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const articles = guides.filter(({ status }) => status !== "trash");
  const article = articles.find(({ slug }) => slug === selected) ?? articles[0];
  const keywords = view === "keywords" && article ? articleKeywords(article, query) : [];
  const current = days.slice(-period - 1, -1);
  const previous = days.slice(-2 * period - 1, -period - 1);
  const total = sum(current);
  const baseline = sum(previous);
  const peak = current.reduce<VisitDay | undefined>((best, row) => !best || row.total > best.total ? row : best, undefined);
  const range = current.length ? current[0].date + " → " + current.at(-1)?.date : "";
  const maxDay = Math.max(1, peak?.total ?? 0);
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const day = (index + 1) % 7;
    const rows = current.filter(({ date }) => new Date(date).getUTCDay() === day);
    return { label: weekday.format(new Date(Date.UTC(2024, 0, 1 + index))), average: rows.length ? sum(rows) / rows.length : 0 };
  });

  return <div className={styles.analytics}>
    <div className={styles.actions} aria-label="Báo cáo phân tích">
      <button type="button" className={view === "traffic" ? styles.primary : styles.outline} aria-pressed={view === "traffic"} onClick={() => setView("traffic")}>Lượt truy cập</button>
      <button type="button" className={view === "keywords" ? styles.primary : styles.outline} aria-pressed={view === "keywords"} onClick={() => setView("keywords")}>Từ khóa bài viết</button>
    </div>
    {view === "traffic" ? <>
      <section className={styles.card}>
        <div className={styles.analyticsHeader}>
          <div><h2>Hiệu suất lượt ghé</h2><p>{range || "Dữ liệu không khả dụng"} · Giờ Việt Nam</p></div>
          <label>Khoảng thời gian <select value={period} onChange={(event) => setPeriod(Number(event.target.value))}>
            {[7, 30, 90].map((value) => <option key={value} value={value}>{value} ngày đã kết thúc</option>)}
          </select></label>
        </div>
        <p>Một lượt ghé được ghi khi trình duyệt chưa có cookie đếm. Cookie được gia hạn 30 phút khi ghi nhận hoạt động. Các kỳ so sánh dùng ngày đã kết thúc.</p>
      </section>
      {current.length > 0 && <>
        <div className={styles.metrics}>
          <section><span>Hôm nay đến hiện tại</span><strong>{number.format(days.at(-1)?.total ?? 0)}</strong></section>
          <section><span>Tổng lượt trong kỳ</span><strong>{number.format(total)}</strong><span>Kỳ trước {number.format(baseline)} lượt {baseline > 0 ? "(" + (total >= baseline ? "+" : "") + number.format((total - baseline) / baseline * 100) + "%)" : ""}</span></section>
          <section><span>Trung bình mỗi ngày</span><strong>{number.format(total / current.length)}</strong></section>
          <section><span>Ngày cao nhất</span><strong>{peak?.total ? number.format(peak.total) : "—"}</strong><span>{peak?.total ? peak.date : "Chưa ghi nhận lượt ghé"}</span></section>
        </div>
        <section className={styles.card}>
          <h2>Xu hướng theo ngày</h2>
          {total === 0 && <p>Chưa ghi nhận lượt ghé trong kỳ này.</p>}
          <div className={styles.chart} aria-hidden="true">
            {current.map(({ date, total }) => <div key={date} title={date + " · " + total + " lượt"} style={{ height: total / maxDay * 100 + "%" }} />)}
          </div>
          <div className={styles.analyticsHeader}><small>{current[0].date}</small><small>{current.at(-1)?.date}</small></div>
          <h2>Trung bình theo thứ trong tuần</h2>
          <dl className={styles.weekdays}>{weekdays.map(({ label, average }) => <div key={label}><dt>{label}</dt><dd>{number.format(average)}</dd></div>)}</dl>
          <div className={styles.actions}><button className={styles.outline} type="button" onClick={() => downloadCsv("luot-ghe-" + period + "-ngay.csv", [["Ngày", "Lượt ghé"], ...current.map(({ date, total }) => [date, total])])}>Tải CSV</button></div>
          <details><summary>Xem bảng số liệu từng ngày</summary><table className={styles.dataTable}>
            <thead><tr><th scope="col">Ngày</th><th scope="col">Lượt ghé</th></tr></thead>
            <tbody>{[...current].reverse().map(({ date, total }) => <tr key={date}><td>{date}</td><td>{number.format(total)}</td></tr>)}</tbody>
          </table></details>
        </section>
      </>}
    </> : <><section className={styles.card}>
      <h2>Nghiên cứu từ khóa theo bài viết</h2>
      <p>Gợi ý lấy từ tiêu đề, đề mục và nội dung bài. Số lần xuất hiện đo trong bài. Để xem lượng tìm kiếm, mức cạnh tranh và giá thầu, hãy tra cứu các cụm đã chọn trong Google Ads Keyword Planner.</p>
      <label>Bài viết <select value={article?.slug ?? ""} onChange={(event) => { setSelected(event.target.value); setQuery(""); }} disabled={!articles.length}>
        {!articles.length && <option value="">Chưa có bài viết</option>}
        {articles.map(({ slug, title, status }) => <option key={slug} value={slug}>{title || slug}{status === "draft" ? " (nháp)" : status === "scheduled" ? " (hẹn giờ)" : ""}</option>)}
      </select></label>
      {article && <>
        <p>Đường dẫn bài viết dự kiến <code>/blog/{article.slug}</code></p>
        <label>Từ khóa muốn kiểm tra <textarea rows={2} maxLength={1000} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ví dụ: làm hộ chiếu online, cấp lại hộ chiếu" /></label>
        <small>Nhập tối đa 20 cụm, phân cách bằng dấu phẩy hoặc xuống dòng. Để trống để xem gợi ý tự động.</small>
        <div className={styles.actions}><button type="button" className={styles.outline} disabled={!keywords.length}
          onClick={() => downloadCsv("tu-khoa-" + article.slug + ".csv", [["Từ khóa", "Trong tiêu đề", "Trong mô tả", "Trong nội dung"], ...keywords.map(({ phrase, title, description, body }) => [phrase, title, description, body])])}>Tải danh sách CSV</button></div>
        {keywords.length ? <div className={styles.analyticsTable}><table className={styles.dataTable}>
          <thead><tr><th scope="col">Cụm từ</th><th scope="col">Tiêu đề</th><th scope="col">Mô tả</th><th scope="col">Nội dung</th></tr></thead>
          <tbody>{keywords.map(({ phrase, title, description, body }) => <tr key={phrase}><th scope="row">{phrase}</th><td>{title}</td><td>{description}</td><td>{body}</td></tr>)}</tbody>
        </table></div> : <p>Chưa có đủ nội dung để gợi ý. Bạn có thể nhập cụm từ để kiểm tra trực tiếp.</p>}
      </>}
    </section>
    {article && <SearchOpportunities key={article.slug} article={article} onEdit={(draft) => onEdit(article.slug, draft)} />}
    {article && <KeywordTrends key={article.slug} article={article} onEdit={(draft) => onEdit(article.slug, draft)} />}
    </>}
  </div>;
}
