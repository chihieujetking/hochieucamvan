"use client";

import { useId, useState, useTransition } from "react";
import { previewArticleHtml } from "./actions";
import { MAX_HTML_LENGTH } from "./html-limit";
import styles from "./admin.module.css";

export function HtmlSectionEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const helpId = useId();
  const [preview, setPreview] = useState<{ html: string; input: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-3">
      <label className="grid gap-1">Mã HTML
        <textarea aria-describedby={helpId} className="font-mono" spellCheck={false} rows={12} maxLength={MAX_HTML_LENGTH} value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
      <p id={helpId} className={styles.muted}>Hỗ trợ đoạn văn, tiêu đề phụ, danh sách, bảng và liên kết. Ảnh trong HTML dùng đường dẫn từ thư viện hoặc thư mục ảnh của website.</p>
      <button className={styles.outline} type="button" disabled={pending} onClick={() => {
        setError("");
        startTransition(async () => {
          try {
            const html = await previewArticleHtml(value);
            if (html === null) { setError("Không xem trước được. Kiểm tra phiên đăng nhập và độ dài mã HTML."); return; }
            setPreview({ html, input: value });
          } catch {
            setError("Không xem trước được. Hãy thử lại.");
          }
        });
      }}>{pending ? "Đang tạo bản xem trước…" : "Xem trước HTML"}</button>
      {error && <p role="alert">{error}</p>}
      {preview && <section className={styles.htmlPreview} aria-label="Bản xem trước HTML">
        {preview.input !== value && <p className={styles.muted}>HTML đã thay đổi. Bấm xem trước để cập nhật.</p>}
        <div dangerouslySetInnerHTML={{ __html: preview.html }} />
      </section>}
    </div>
  );
}
