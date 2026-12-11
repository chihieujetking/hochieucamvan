"use client";

import Link from "next/link";
import { LayoutDashboard, FileText, House, MessageSquare, Settings, ArrowUpRight, Plus, Search, ChartNoAxesColumn, Megaphone, ScanSearch, History, Images } from "lucide-react";
import type { VisitDay, VisitTotals } from "@/lib/visit-counts";
import styles from "./admin.module.css";
import Image from "next/image";
import { useState, useTransition } from "react";
import { bannerSlideLimit, legacyBannerSlides, type BannerSlide } from "@/lib/banner-slides";
import { homeSections } from "@/lib/content-defaults";
import type { Content } from "@/lib/content";
import type { Guide } from "@/app/blog/guides";
import { HtmlSectionEditor } from "./html-section-editor";
import { importArticle, loadRevision, save } from "./actions";

const copyLabels: Record<keyof Content["site"]["copy"], string> = {
  mark: "Chữ trên biểu tượng", brandPrefix: "Dòng đầu thương hiệu", brandName: "Tên thương hiệu", blogNav: "Tên menu Blog",
  contactNav: "Tên menu liên hệ", eyebrow: "Dòng giới thiệu trên tiêu đề", heroTitle: "Tiêu đề chính", heroAccent: "Chữ nhấn trong tiêu đề",
  heroDescription: "Mô tả đầu trang", consult: "Nút tư vấn", servicesLink: "Nút xem dịch vụ", image: "Đường dẫn ảnh đầu trang trong public",
  imageAlt: "Mô tả ảnh cho trình đọc màn hình", services: "Tiêu đề mục dịch vụ",
  passport: "Tên dịch vụ hộ chiếu", passportDescription: "Mô tả dịch vụ hộ chiếu", processLink: "Nút xem quy trình",
  identity: "Tên dịch vụ CCCD", identityDescription: "Mô tả dịch vụ CCCD", identityLink: "Nút tư vấn CCCD", cases: "Tiêu đề mục hồ sơ",
  casesIntro: "Giới thiệu mục hồ sơ", readGuide: "Nút đọc hướng dẫn", expressTitle: "Tiêu đề khối làm nhanh",
  expressText: "Nội dung khối làm nhanh", process: "Tiêu đề quy trình", step: "Nhãn mỗi bước", faq: "Tiêu đề câu hỏi",
  feedbackTitle: "Tiêu đề mục phản hồi", feedbackInvitation: "Lời mời gửi phản hồi", feedbackAction: "Nhãn nút gửi phản hồi",
  blog: "Tiêu đề Blog", allArticles: "Nút xem toàn bộ bài viết", footerName: "Tên ở chân trang", footerText: "Mô tả ở chân trang",
};

const siteLabels = {
  phoneNumber: "Số điện thoại", email: "Email", facebook: "Liên kết Facebook", metaTitle: "Tiêu đề tìm kiếm trang chủ", metaDescription: "Mô tả tìm kiếm trang chủ",
  blogDescription: "Giới thiệu Blog", backToArticles: "Nút trở về danh sách bài", contents: "Tiêu đề mục lục",
  sources: "Tiêu đề nguồn", related: "Tiêu đề bài liên quan",
} satisfies Record<Exclude<keyof Content["site"], "copy" | "bannerSlides" | "homeLayout" | "publicUrl" | "announcement" | "feedback" | "navigation" | "steps" | "passportCases" | "questions">, string>;

function formAsHtml(text: string, items?: string[]) {
  const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const paragraphs = text.split(/\n\s*\n/).filter((value) => value.trim()).map((value) => "<p>" + escape(value).replaceAll("\n", "<br>") + "</p>");
  if (items?.length) paragraphs.push("<ul>\n" + items.map((item) => "  <li>" + escape(item) + "</li>").join("\n") + "\n</ul>");
  return paragraphs.join("\n");
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 font-medium">
    {label}
    <textarea className="rounded border p-2 font-normal" rows={value.length > 90 ? 3 : 1} value={value} onChange={(event) => onChange(event.target.value)} />
  </label>;
}

function ListEditor<T>({ title, rows, empty, update, render, include, describe }: {
  title: string; rows: T[]; empty: T; update: (rows: T[]) => void;
  include?: (row: T) => boolean;
  describe?: (row: T, index: number) => string;
  render: (row: T, change: (row: T) => void) => React.ReactNode;
}) {
  return <fieldset className="grid gap-3 rounded border p-4">
    <legend className="px-2 font-semibold">{title}</legend>
    {rows.map((row, index) => (!include || include(row)) && <details key={index} className={styles.item}>
      <summary>{describe?.(row, index) || "Mục " + (index + 1)}</summary>
      <div className="grid gap-3 p-3">
      {render(row, (updated) => update(rows.map((value, position) => position === index ? updated : value)))}
      <button type="button" className="justify-self-start text-red-700 underline" onClick={() => update(rows.filter((_, position) => position !== index))}>Xóa mục {index + 1}</button>
      </div>
    </details>)}
    {include && !rows.some(include) && <p className={styles.muted}>Không có mục nào trong bộ lọc này.</p>}
    <button type="button" className="justify-self-start underline" onClick={() => update([...rows, empty])}>Thêm mục</button>
  </fieldset>;
}

export function Editor({ initial, initialRevision, visits, days, initialHistory, initialMedia, logout }: { initial: Content; initialRevision: string; visits: VisitTotals | null; days: VisitDay[]; initialHistory: { id: string; date: string }[]; initialMedia: string[]; logout: () => Promise<void> }) {
  const [content, setContent] = useState(initial);
  const [version, setVersion] = useState(initialRevision);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<"overview" | "site" | "blog" | "reviews" | "settings" | "analytics" | "marketing" | "seo" | "history" | "media">("overview");
  const [group, setGroup] = useState<"hero" | "services" | "faq" | "layout">("hero");
  const [reviewFilter, setReviewFilter] = useState<"pending" | "published" | "sample" | "all">("pending");
  const [history, setHistory] = useState(initialHistory);
  const [media, setMedia] = useState(initialMedia);
  const [articleStatus, setArticleStatus] = useState("");
  const [imageSection, setImageSection] = useState(0);
  const [importNotice, setImportNotice] = useState("");
  const [importUrl, setImportUrl] = useState("");
  const [importPermission, setImportPermission] = useState(false);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, startTransition] = useTransition();
  const { site, guides } = content;
  const guide = selected === null ? undefined : guides[selected];
  const dirty = content !== saved;
  const waiting = site.feedback.filter((entry) => !entry.sample && entry.status === "pending").length;
  const panels = [
    { id: "overview", title: "Tổng quan", description: "Theo dõi nội dung, đánh giá và lượt ghé website.", icon: LayoutDashboard },
    { id: "blog", title: "Bài viết", description: "Tìm bài, chỉnh nội dung và quản lý thứ tự hiển thị.", icon: FileText },
    { id: "site", title: "Trang chủ", description: "Chỉnh nội dung theo từng khu vực trên trang.", icon: House },
    { id: "reviews", title: "Đánh giá", description: "Duyệt phản hồi khách hàng trước khi công khai.", icon: MessageSquare },
    { id: "media", title: "Thư viện ảnh", description: "Xem lại ảnh đã tải và tái sử dụng trong bài viết.", icon: Images },
    { id: "analytics", title: "Phân tích", description: "Theo dõi lượt ghé thực tế trong 30 ngày gần nhất.", icon: ChartNoAxesColumn },
    { id: "marketing", title: "Marketing", description: "Quản lý thanh thông báo và liên kết trên trang chủ.", icon: Megaphone },
    { id: "seo", title: "SEO", description: "Cấu hình tên miền, metadata và kiểm tra sitemap.", icon: ScanSearch },
    { id: "history", title: "Lịch sử", description: "Xem và khôi phục nội dung từ những lần lưu gần đây.", icon: History },
    { id: "settings", title: "Cài đặt", description: "Quản lý thương hiệu, liên hệ, menu và SEO.", icon: Settings },
  ] as const;
  const maxDay = Math.max(1, ...days.map(({ total }) => total));
  const filteredGuides = guides.map((entry, index) => ({ entry, index })).filter(({ entry }) =>
    (articleStatus ? (entry.status ?? "published") === articleStatus : entry.status !== "trash")
    && (!topic || entry.topic === topic)
    && (entry.title + " " + entry.slug).toLocaleLowerCase("vi").includes(query.trim().toLocaleLowerCase("vi")));
  const panel = panels.find((entry) => entry.id === tab) ?? panels[0];
  const includesReview = (entry: Content["site"]["feedback"][number]) => {
    if (reviewFilter === "all") return true;
    if (reviewFilter === "sample") return !!entry.sample;
    return !entry.sample && (reviewFilter === "pending" ? entry.status === "pending" : entry.status !== "pending");
  };
  const fields = (keys: (keyof typeof copyLabels)[]) => <div className={styles.fields}>{keys.map((key) =>
    <Field key={key} label={copyLabels[key]} value={site.copy[key]} onChange={(value) => siteChange({ copy: { ...site.copy, [key]: value } })} />
  )}</div>;

  const slides = site.bannerSlides ?? legacyBannerSlides(site.copy.image, site.copy.imageAlt);
  function addBannerSlides(images: BannerSlide[]) {
    setContent((current) => {
      const currentSite = current.site;
      const existing = currentSite.bannerSlides ?? legacyBannerSlides(currentSite.copy.image, currentSite.copy.imageAlt);
      const sources = new Set(existing.map(({ src }) => src));
      const added = images.filter(({ src }) => !sources.has(src));
      return { ...current, site: { ...currentSite, bannerSlides: [...existing, ...added].slice(0, bannerSlideLimit) } };
    });
  }

  function siteChange(patch: Partial<Content["site"]>) {
    setContent({ ...content, site: { ...site, ...patch } });
  }

  function guideChange(patch: Partial<Guide>) {
    setContent({ ...content, guides: guides.map((entry, index) => index === selected ? { ...entry, ...patch } : entry) });
  }

  function addGuide(article?: Pick<Guide, "title" | "description" | "sections" | "sources" | "sourceImages">) {
    let suffix = guides.length + 1;
    while (guides.some((entry) => entry.slug === "bai-viet-" + suffix)) suffix += 1;
    setContent({ ...content, guides: [...guides, { slug: "bai-viet-" + suffix, title: "", description: "", topic: "Hộ chiếu", status: "draft", sections: [{ title: "", text: "" }], sources: [], ...article }] });
    setSelected(guides.length);
    setArticleStatus("draft");
  }

  function insertSourceReplacement(src: string, alt: string) {
    if (!guide) return;
    const image = { src, alt, caption: "" };
    const position = Math.min(imageSection, Math.max(0, guide.sections.length - 1));
    if (!guide.sections.length) {
      guideChange({ sections: [{ title: "Ảnh minh họa", text: "", images: [image] }] });
      return;
    }
    guideChange({ sections: guide.sections.map((section, index) => index === position && !section.images?.some((item) => item.src === src)
      ? { ...section, images: [...(section.images ?? []), image] }
      : section) });
  }

  function importFromUrl() {
    if (!importUrl.trim()) return;
    if (dirty) {
      setImportNotice("Có thay đổi chưa lưu. Hãy lưu trước khi nhập thêm bài.");
      return;
    }
    setNotice("");
    setImportNotice("Đang đọc trang nguồn…");
    startTransition(async () => {
      try {
        const result = await importArticle(importUrl, importPermission, version);
        if (!result.content) { setImportNotice(result.error ?? "Chưa đọc được bài."); return; }
        setContent(result.content);
        setSaved(result.content);
        setVersion(result.revision);
        if (result.history) setHistory(result.history);
        setSelected(result.content.guides.length - 1);
        setArticleStatus("draft");
        setQuery("");
        setTopic("");
        setNotice(importPermission && !result.hasBody
          ? "Đã lưu bản nháp từ thông tin nguồn. Không tìm thấy phần văn bản bài viết."
          : "Đã nhập và lưu trong mục Bản nháp.");
        setImportNotice("");
        setImportUrl("");
        setImportPermission(false);
      } catch {
        setImportNotice("Không kết nối được trình nhập. Hãy thử lại.");
      }
    });
  }

  function uploadImages(files: File[], onComplete: (images: { src: string; alt: string; caption: string }[]) => void) {
    if (files.length === 0) return;
    setNotice("");
    startTransition(async () => {
      const images: { src: string; alt: string; caption: string }[] = [];
      const failures: string[] = [];
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) {
          failures.push(file.name);
          continue;
        }
        try {
          const body = new FormData();
          body.set("image", file);
          const response = await fetch("/admin/media", { method: "POST", body });
          const result = await response.json() as { src?: string };
          if (response.ok && result.src) images.push({ src: result.src, alt: "", caption: "" });
          else failures.push(file.name);
        } catch {
          failures.push(file.name);
        }
      }
      if (images.length) {
        setMedia((current) => [...images.map(({ src }) => src), ...current]);
        onComplete(images);
      }
      if (failures.length) setNotice("Chưa tải được ảnh: " + failures.join(", "));
      else setNotice("Đã tải ảnh. Bấm Lưu thay đổi để áp dụng nội dung đã chỉnh.");
    });
  }

  function submit() {
    setNotice("");
    startTransition(async () => {
      const result = await save(JSON.stringify(content), version);
      if (result.error) setNotice(result.error);
      if (result.revision) {
        setVersion(result.revision);
        setSaved(content);
        if (result.history) setHistory(result.history);
        setNotice("Đã lưu và cập nhật website.");
      }
    });
  }

  return <div className={styles.shell}>
    <aside className={styles.sidebar}>
      <div className={styles.brand}><span>CV</span><div><strong>{site.copy.footerName}</strong><small>Quản trị website</small></div></div>
      <nav aria-label="Quản trị website">{panels.map(({ id, title, icon: Icon }) => (
        <button key={id} type="button" disabled={busy} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
          <Icon size={18} aria-hidden="true" />{title}{id === "reviews" && waiting > 0 && <span className={styles.count}>{waiting}</span>}
        </button>
      ))}</nav>
      <form action={logout}><button type="submit" disabled={busy}>Đăng xuất</button></form>
    </aside>
    <main className={styles.workspace}>
      <header className={styles.header}><div><h1>{panel.title}</h1><p>{panel.description}</p></div><Link href="/" className={styles.outline}>Xem website <ArrowUpRight size={16} /></Link></header>
      <fieldset disabled={busy} className={styles.panel}>
      {tab === "overview" && <>
        <div className={styles.metrics}>
          <button type="button" onClick={() => setTab("blog")}><FileText size={19} /><span>Bài viết</span><strong>{guides.length}</strong></button>
          <button type="button" onClick={() => { setReviewFilter("pending"); setTab("reviews"); }}><MessageSquare size={19} /><span>Chờ duyệt</span><strong>{waiting}</strong></button>
          <section><span>Lượt ghé hôm nay</span><strong>{visits?.day ?? "—"}</strong></section>
          <section><span>Lượt ghé tuần này</span><strong>{visits?.week ?? "—"}</strong></section>
          <section><span>Lượt ghé tháng này</span><strong>{visits?.month ?? "—"}</strong></section>
        </div>
        <section className={styles.card}><h2>Thao tác nhanh</h2><div className={styles.actions}>
          <button className={styles.primary} type="button" onClick={() => { addGuide(); setTab("blog"); }}><Plus size={18} /> Thêm bài viết</button>
          <button className={styles.outline} type="button" onClick={() => { setGroup("hero"); setTab("site"); }}>Chỉnh banner</button>
        </div></section>
      </>}
      {tab === "analytics" && <section className={styles.card}>
        <h2>Lượt ghé theo ngày</h2>
        {!days.length && <p>Chưa đọc được dữ liệu thống kê.</p>}
        <div className={styles.chart} aria-hidden="true">
          {days.map(({ date, total }) => <div key={date} title={date + " · " + total + " lượt"} style={{ height: Math.max(2, total / maxDay * 100) + "%" }} />)}
        </div>
        <details><summary>Xem số liệu chi tiết</summary><table className={styles.dataTable}>
          <thead><tr><th>Ngày</th><th>Lượt ghé</th></tr></thead>
          <tbody>{[...days].reverse().map(({ date, total }) => <tr key={date}><td>{date}</td><td>{total}</td></tr>)}</tbody>
        </table></details>
      </section>}
      {tab === "seo" && <section className={styles.card}>
        <Field label="Địa chỉ website chính" value={site.publicUrl} onChange={(publicUrl) => siteChange({ publicUrl })} />
        <Field label="Tiêu đề trang chủ" value={site.metaTitle} onChange={(metaTitle) => siteChange({ metaTitle })} />
        <Field label="Mô tả trang chủ" value={site.metaDescription} onChange={(metaDescription) => siteChange({ metaDescription })} />
        <div className={styles.searchPreview}><span>{site.publicUrl}</span><strong>{site.metaTitle}</strong><p>{site.metaDescription}</p></div>
        <div className={styles.actions}><a className={styles.outline} href="/sitemap.xml">Sitemap XML</a><a className={styles.outline} href="/robots.txt">robots.txt</a></div>
      </section>}
      {tab === "marketing" && <section className={styles.card}>
        <label><input type="checkbox" checked={site.announcement.enabled} onChange={(event) => siteChange({ announcement: { ...site.announcement, enabled: event.target.checked } })} /> Hiển thị thông báo trên trang chủ</label>
        <Field label="Nội dung thông báo" value={site.announcement.message} onChange={(message) => siteChange({ announcement: { ...site.announcement, message } })} />
        <Field label="Nhãn liên kết" value={site.announcement.label} onChange={(label) => siteChange({ announcement: { ...site.announcement, label } })} />
        <Field label="Đường dẫn" value={site.announcement.href} onChange={(href) => siteChange({ announcement: { ...site.announcement, href } })} />
        {site.announcement.message && <p className={styles.previewAnnouncement}>{site.announcement.message} <strong>{site.announcement.label}</strong></p>}
      </section>}
      {tab === "media" && <section className={styles.card}>
        <label>Tải ảnh JPG, PNG hoặc WebP (tối đa 8 MB mỗi ảnh)<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          uploadImages(files, () => setNotice("Ảnh đã lưu vào thư viện."));
        }} /></label>
        {media.length === 0 && <p>Chưa có ảnh tải lên.</p>}
        <div className={styles.mediaGrid}>{media.map((src, index) => <a key={src} href={src} target="_blank" rel="noreferrer">
          <Image src={src} alt={"Ảnh thư viện " + (index + 1)} width={180} height={120} unoptimized />
        </a>)}</div>
      </section>}
      {tab === "history" && <section className={styles.card}>
        <p>Giữ tối đa 10 phiên bản trước khi lưu. Nội dung khôi phục sẽ được nạp vào trình chỉnh sửa để bạn kiểm tra và lưu.</p>
        {history.length === 0 && <p>Chưa có phiên bản được ghi lại.</p>}
        {history.map(({ id, date }) => <div className={styles.actions} key={id}>
          <time dateTime={date}>{new Date(date).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</time>
          <button className={styles.outline} type="button" onClick={() => {
            if (dirty && !window.confirm("Thay nội dung đang chỉnh bằng phiên bản này?")) return;
            startTransition(async () => {
              const restored = await loadRevision(id);
              if (!restored) { setNotice("Không đọc được phiên bản."); return; }
              setContent(restored); setSelected(null); setNotice("Đã nạp phiên bản. Bấm Lưu thay đổi để áp dụng.");
            });
          }}>Nạp phiên bản</button>
        </div>)}
      </section>}
      {tab === "settings" && <>
        <div className={styles.fields}>
          {(Object.keys(siteLabels) as (keyof typeof siteLabels)[]).map((key) =>
            <Field key={key} label={siteLabels[key]} value={site[key]} onChange={(value) => siteChange({ [key]: value })} />)}
        </div>
        {fields(["mark", "brandPrefix", "brandName", "blogNav", "contactNav", "footerName", "footerText"])}
      </>}
      {tab === "site" && <>
        <div className={styles.actions}>{([["hero", "Đầu trang"], ["services", "Dịch vụ & hồ sơ"], ["faq", "FAQ & Blog"], ["layout", "Bố cục"]] as const).map(([id, label]) => (
          <button key={id} type="button" className={group === id ? styles.primary : styles.outline} aria-pressed={group === id} onClick={() => setGroup(id)}>{label}</button>
        ))}</div>
      </>}
      {tab === "site" && group === "layout" && <section className={styles.card}>
        <h2>Thứ tự hiển thị trang chủ</h2>
        {site.homeLayout.map((row, index) => (
          <div className={styles.actions} key={row.key}>
            <label><input type="checkbox" checked={row.visible} onChange={(event) => siteChange({ homeLayout: site.homeLayout.map((item) => item.key === row.key ? { ...item, visible: event.target.checked } : item) })} /> {homeSections[row.key]}</label>
            {[-1, 1].map((direction) => <button className={styles.outline} type="button" key={direction} disabled={index + direction < 0 || index + direction >= site.homeLayout.length}
              aria-label={(direction < 0 ? "Đưa lên " : "Đưa xuống ") + homeSections[row.key]} onClick={() => {
                const homeLayout = [...site.homeLayout];
                [homeLayout[index], homeLayout[index + direction]] = [homeLayout[index + direction], homeLayout[index]];
                siteChange({ homeLayout });
              }}>{direction < 0 ? "↑" : "↓"}</button>)}
          </div>
        ))}
        <Link className={styles.outline} href="/">Xem trang đang công khai</Link>
      </section>}
      {tab === "site" && group === "hero" && <>
        {fields(["eyebrow", "heroTitle", "heroAccent", "heroDescription", "consult", "servicesLink"])}
        <section className={styles.card}>
          <h2>Ảnh tự động chạy trên trang chủ</h2>
          <p>{slides.length} / {bannerSlideLimit} ảnh. Ảnh chạy theo thứ tự bên dưới, mỗi 3 giây. Nếu chỉ có một ảnh, banner sẽ đứng yên.</p>
          <ol className={styles.bannerList}>
            {slides.map((slide, index) => <li key={slide.src}>
              <Image src={slide.src} alt={slide.alt || "Ảnh banner"} width={160} height={110} unoptimized />
              <div>
                <strong>Ảnh {index + 1}{index === 0 ? " · Hiện đầu tiên" : ""}</strong>
                <Field label="Mô tả ảnh" value={slide.alt} onChange={(alt) => siteChange({ bannerSlides: slides.map((row, i) => i === index ? { ...row, alt } : row) })} />
                <label><input type="checkbox" checked={slide.poster} onChange={(event) => siteChange({ bannerSlides: slides.map((row, i) => i === index ? { ...row, poster: event.target.checked } : row) })} /> Hiện trọn ảnh, không cắt mép</label>
                <div className={styles.actions}>
                  {[-1, 1].map((direction) => <button key={direction} className={styles.outline} type="button"
                    disabled={index + direction < 0 || index + direction >= slides.length} onClick={() => {
                      const bannerSlides = [...slides];
                      [bannerSlides[index], bannerSlides[index + direction]] = [bannerSlides[index + direction], bannerSlides[index]];
                      siteChange({ bannerSlides });
                    }}>{direction < 0 ? "Đưa lên" : "Đưa xuống"}</button>)}
                  <button type="button" className={styles.outline} disabled={slides.length === 1}
                    onClick={() => siteChange({ bannerSlides: slides.filter((_, i) => i !== index) })}>Bỏ khỏi vòng chiếu</button>
                </div>
              </div>
            </li>)}
          </ol>
          <label>Thêm ảnh JPG, PNG hoặc WebP, tối đa 8 MB mỗi ảnh
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy || slides.length >= bannerSlideLimit} onChange={(event) => {
              const files = Array.from(event.target.files ?? []).slice(0, bannerSlideLimit - slides.length);
              event.target.value = "";
              uploadImages(files, (images) => addBannerSlides(images.map(({ src }) => ({ src, alt: "", poster: true }))));
            }} />
          </label>
          {media.some((src) => !slides.some((slide) => slide.src === src)) && <label>Hoặc chọn ảnh từ thư viện
            <select value="" disabled={slides.length >= bannerSlideLimit} onChange={(event) => {
              if (event.target.value) addBannerSlides([{ src: event.target.value, alt: "", poster: true }]);
            }}>
              <option value="">Chọn ảnh có sẵn</option>
              {media.filter((src) => !slides.some((slide) => slide.src === src)).map((src, index) => <option key={src} value={src}>Ảnh thư viện {index + 1} · {src.split("/").pop()}</option>)}
            </select>
          </label>}
          <p>Bấm Lưu thay đổi để cập nhật trang chủ. Ảnh đã bỏ khỏi vòng chiếu vẫn còn trong thư viện nếu được tải lên từ Admin.</p>
        </section>
      </>}
      {tab === "settings" && <ListEditor title="Menu trang chủ" rows={site.navigation} empty={["", "#dich-vu"]} update={(navigation) => siteChange({ navigation })}
          render={([label, href], change) => <>
            <Field label="Tên mục" value={label} onChange={(value) => change([value, href])} />
            <label className="grid gap-1">Mục đích đến
              <select className="rounded border p-2" value={href} onChange={(event) => change([label, event.target.value])}>
                <option value="#dich-vu">Dịch vụ</option><option value="#ho-so">Hồ sơ</option><option value="#quy-trinh">Quy trình</option><option value="#cau-hoi">Câu hỏi</option>
              </select>
            </label>
          </>} />}
      {tab === "site" && group === "services" && <>
        {fields(["services", "passport", "passportDescription", "processLink", "identity", "identityDescription", "identityLink", "cases", "casesIntro", "readGuide", "expressTitle", "expressText", "process", "step"])}
        <ListEditor title="Quy trình" rows={site.steps} empty={{ title: "", text: "" }} update={(steps) => siteChange({ steps })}
          render={(row, change) => <><Field label="Tên bước" value={row.title} onChange={(title) => change({ ...row, title })} /><Field label="Mô tả" value={row.text} onChange={(text) => change({ ...row, text })} /></>} />
        <ListEditor title="Các trường hợp hồ sơ" rows={site.passportCases} empty={{ title: "", text: "", slug: "" }} update={(passportCases) => siteChange({ passportCases })}
          render={(row, change) => <>
            <Field label="Tiêu đề" value={row.title} onChange={(title) => change({ ...row, title })} />
            <Field label="Mô tả" value={row.text} onChange={(text) => change({ ...row, text })} />
            <label className="grid gap-1">Bài hướng dẫn
              <select className="rounded border p-2" value={guides.some(({ slug }) => slug === row.slug) ? row.slug : ""} onChange={(event) => change({ ...row, slug: event.target.value })}>
                <option value="">Không gắn bài</option>{guides.map(({ slug, title }, index) => <option key={index} value={slug}>{title || slug}</option>)}
              </select>
            </label>
          </>} />
      </>}
      {tab === "reviews" && <section id="phan-hoi" className="grid scroll-mt-4 gap-3">
          {fields(["feedbackTitle", "feedbackInvitation", "feedbackAction"])}
          <label className={styles.filter}>Lọc đánh giá<select value={reviewFilter} onChange={(event) => setReviewFilter(event.target.value as typeof reviewFilter)}><option value="pending">Chờ duyệt</option><option value="published">Công khai</option><option value="sample">Đánh giá mẫu</option><option value="all">Tất cả</option></select></label>
          <p>{site.feedback.filter(({ status }) => status === "pending").length} đánh giá đang ẩn hoặc chờ duyệt từ trước. Đánh giá mới hiển thị ngay. Chọn trạng thái và bấm Lưu thay đổi để cập nhật trang chủ.</p>
          <ListEditor title="Phản hồi khách hàng" rows={site.feedback} include={includesReview} describe={(entry) => entry.name || "Phản hồi mới"} empty={{ name: "", message: "", rating: 5, status: "pending" }} update={(feedback) => siteChange({ feedback })}
          render={(row, change) => <>
            {row.sample && <p className="font-semibold text-red-700">Đánh giá mẫu</p>}
            <Field label={row.sample ? "Tên mẫu" : "Tên hiển thị (đã có đồng ý công khai)"} value={row.name} onChange={(name) => change({ ...row, name })} />
            <Field label="Số điện thoại (chỉ quản trị)" value={row.phone ?? ""} onChange={(phone) => change({ ...row, phone: phone.trim() || undefined })} />
            <Field label="Nội dung phản hồi" value={row.message} onChange={(message) => change({ ...row, message })} />
            {row.image && <div>
              <a href={row.image} target="_blank" rel="noreferrer"><Image src={row.image} alt="Ảnh khách gửi kèm" width={240} height={160} unoptimized className="h-40 w-auto max-w-full object-contain" /></a>
              <button type="button" className="underline" onClick={() => change({ ...row, image: undefined })}>Gỡ ảnh khỏi đánh giá</button>
            </div>}
            <label className="grid gap-1">Số sao
              <select className="rounded border p-2" value={row.rating ?? ""} onChange={(event) => change({ ...row, rating: event.target.value ? Number(event.target.value) : undefined })}>
                <option value="">Không có điểm</option>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} sao</option>)}
              </select>
            </label>
            <label className="grid gap-1">Trạng thái
              <select className="rounded border p-2" value={row.status ?? "approved"} onChange={(event) => change({ ...row, status: event.target.value === "approved" ? "approved" : "pending" })}>
                <option value="pending">Ẩn khỏi trang chủ</option>
                <option value="approved">Đã duyệt / Công khai</option>
              </select>
            </label>
          </>} />
        </section>}
      {tab === "site" && group === "faq" && <>
        {fields(["faq", "blog", "allArticles"])}
        <ListEditor title="Câu hỏi thường gặp" rows={site.questions} empty={["", ""]} update={(questions) => siteChange({ questions })}
          render={([q, a], change) => <><Field label="Câu hỏi" value={q} onChange={(value) => change([value, a])} /><Field label="Câu trả lời" value={a} onChange={(value) => change([q, value])} /></>} />
      </>}
      {tab === "blog" && !guide && <>
        <details className={styles.item}>
          <summary>Nhập bài từ liên kết</summary>
          <div className="grid gap-3 p-3">
            <label className="grid gap-1">URL bài viết
              <input type="url" maxLength={2000} placeholder="https://…" value={importUrl} onChange={(event) => setImportUrl(event.target.value)} />
            </label>
            <p className={styles.muted}>Mặc định lấy tiêu đề, mô tả và liên kết nguồn.</p>
            <label><input type="checkbox" checked={importPermission} onChange={(event) => setImportPermission(event.target.checked)} /> Tôi sở hữu hoặc có quyền đăng lại nội dung. Nhập cả nội dung văn bản.</label>
            <button className={styles.primary} type="button" disabled={!importUrl.trim() || busy} onClick={importFromUrl}>Nhập vào bản nháp</button>
            {importNotice && <p role="status">{importNotice}</p>}
          </div>
        </details>
        <div className={styles.toolbar}>
          <label className={styles.search}><Search size={18} /><input aria-label="Tìm bài viết" placeholder="Tìm tiêu đề hoặc đường dẫn" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Lọc chủ đề" value={topic} onChange={(event) => setTopic(event.target.value)}><option value="">Tất cả chủ đề</option><option>Hộ chiếu</option><option>CCCD</option></select>
          <select aria-label="Lọc trạng thái" value={articleStatus} onChange={(event) => setArticleStatus(event.target.value)}><option value="">Bài đang quản lý</option><option value="draft">Bản nháp</option><option value="published">Đã xuất bản</option><option value="scheduled">Đặt lịch</option><option value="trash">Thùng rác</option></select>
          <button className={styles.primary} type="button" onClick={() => addGuide()}><Plus size={18} /> Thêm bài</button>
        </div>
        <div className={styles.articles}>
          {filteredGuides.map(({ entry, index }) => (
            <button key={entry.slug} type="button" onClick={() => setSelected(index)}><strong>{entry.title || "Bài mới"}</strong><span>{entry.topic} · {entry.priority === undefined ? "Ngẫu nhiên" : "Ưu tiên " + entry.priority}</span></button>
          ))}
          {filteredGuides.length === 0 && <p className={styles.muted}>Không tìm thấy bài phù hợp.</p>}
        </div>
      </>}
      {tab === "blog" && guide && <>
          <button className={styles.outline} type="button" onClick={() => setSelected(null)}>← Danh sách bài viết</button>
          <label className={styles.filter}>Trạng thái bài viết
            <select value={guide.status ?? "published"} onChange={(event) => guideChange({ status: event.target.value as Guide["status"] })}>
              <option value="draft">Bản nháp</option><option value="published">Công khai</option><option value="scheduled">Đặt lịch</option><option value="trash">Thùng rác</option>
            </select>
          </label>
          {guide.status === "scheduled" && <label className={styles.filter}>Ngày giờ xuất bản (giờ Việt Nam)
            <input type="datetime-local" value={guide.publishAt?.slice(0, 16) ?? ""}
              onChange={(event) => guideChange({ publishAt: event.target.value ? event.target.value + ":00+07:00" : undefined })} />
          </label>}
          <details className={styles.item}><summary>SEO của bài viết</summary><div className="grid gap-3 p-3">
            <Field label="Tiêu đề tìm kiếm" value={guide.seoTitle ?? ""} onChange={(seoTitle) => guideChange({ seoTitle })} />
            <Field label="Mô tả tìm kiếm" value={guide.seoDescription ?? ""} onChange={(seoDescription) => guideChange({ seoDescription })} />
            <div className={styles.searchPreview}><strong>{guide.seoTitle || guide.title}</strong><p>{guide.seoDescription || guide.description}</p></div>
          </div></details>
          <Field label="Tiêu đề bài viết" value={guide.title} onChange={(title) => guideChange({ title })} />
          <Field label="Đường dẫn bài viết (slug)" value={guide.slug} onChange={(slug) => setContent({
            guides: guides.map((entry, index) => index === selected ? { ...entry, slug } : entry),
            site: { ...site, passportCases: site.passportCases.map((row) => guide.slug && row.slug === guide.slug ? { ...row, slug } : row) },
          })} />
          <label className="grid gap-1">Thứ tự ưu tiên
            <input type="number" min={1} max={9999} step={1} className="rounded border p-2" value={guide.priority ?? ""}
              placeholder="Bỏ trống để hiển thị ngẫu nhiên"
              onChange={(event) => guideChange({ priority: event.target.value ? Number(event.target.value) : undefined })} />
            <span className="text-sm">Số nhỏ hơn xuất hiện trước. Các bài không đặt số được xáo trộn phía sau.</span>
          </label>
          <Field label="Mô tả bài viết" value={guide.description} onChange={(description) => guideChange({ description })} />
          <label className="grid gap-1">Chủ đề
            <select className="rounded border p-2" value={guide.topic} onChange={(event) => guideChange({ topic: event.target.value === "CCCD" ? "CCCD" : "Hộ chiếu" })}>
              <option>Hộ chiếu</option><option>CCCD</option>
            </select>
          </label>
          {guide.sourceImages && guide.sourceImages.length > 0 && <details className={styles.item}>
            <summary>Ảnh từ bài nguồn ({guide.sourceImages.length})</summary>
            <div className="grid gap-2 p-3">
              <p className={styles.muted}>Ảnh nguồn hiển thị để đối chiếu. Chọn ảnh từ thư viện hoặc tải ảnh mới để dùng trong bài.</p>
              {guide.sections.length > 0 && <label className="grid gap-1">Chèn ảnh thay thế vào phần
                <select value={Math.min(imageSection, guide.sections.length - 1)} onChange={(event) => setImageSection(Number(event.target.value))}>
                  {guide.sections.map(({ title }, index) => <option key={index} value={index}>{title || "Phần " + (index + 1)}</option>)}
                </select>
              </label>}
              <ul className="grid gap-2">{guide.sourceImages.map(({ src, alt }, index) => (
                <li className="grid gap-2 rounded border p-3" key={src}>
                  <Image src={src} alt={alt || "Ảnh nguồn " + (index + 1)} width={360} height={220} unoptimized loading="lazy" referrerPolicy="no-referrer" className={styles.sourceThumb} />
                  <a className="underline" href={src} target="_blank" rel="noopener noreferrer">{alt || "Mở ảnh nguồn " + (index + 1)} ↗</a>
                  {media.length > 0 && <label className="grid gap-1">Chọn ảnh thay thế từ thư viện
                    <select value="" onChange={(event) => { if (event.target.value) insertSourceReplacement(event.target.value, alt); }}>
                      <option value="">Chọn ảnh</option>{media.map((file, position) => <option key={file} value={file}>Ảnh {position + 1} · {file.slice(-12)}</option>)}
                    </select>
                  </label>}
                  <label className="grid gap-1">Hoặc tải ảnh thay thế
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) uploadImages([file], ([replacement]) => insertSourceReplacement(replacement.src, alt));
                    }} />
                  </label>
                </li>
              ))}</ul>
            </div>
          </details>}
          <ListEditor title="Các phần trong bài" rows={guide.sections} describe={(row, index) => row.title || "Phần " + (index + 1)} empty={{ title: "", text: "" }} update={(sections) => guideChange({ sections })}
            render={(row, change) => <>
              <Field label="Tiêu đề phần" value={row.title} onChange={(title) => change({ ...row, title })} />
              <div className={styles.actions} aria-label="Chế độ soạn nội dung">
                <button type="button" className={row.html === undefined ? styles.primary : styles.outline} aria-pressed={row.html === undefined} onClick={() => {
                  if (row.html !== undefined && window.confirm("Dùng lại nội dung form? Phần HTML đang chỉnh sẽ được bỏ.")) change({ ...row, html: undefined });
                }}>Form nội dung</button>
                <button type="button" className={row.html !== undefined ? styles.primary : styles.outline} aria-pressed={row.html !== undefined} onClick={() => {
                  if (row.html === undefined) change({ ...row, html: formAsHtml(row.text, row.items) });
                }}>Soạn HTML</button>
              </div>
              {row.html !== undefined ? <HtmlSectionEditor value={row.html} onChange={(html) => change({ ...row, html })} /> : <>
              <label className="grid gap-1">Nội dung<textarea className="rounded border p-2" rows={7} value={row.text} onChange={(event) => change({ ...row, text: event.target.value })} /></label>
              <label className="grid gap-1">Các ý gạch đầu dòng (mỗi ý một dòng)<textarea className="rounded border p-2" rows={3} value={row.items?.join("\n") ?? ""} onChange={(event) => change({ ...row, items: event.target.value === "" ? undefined : event.target.value.split("\n") })} /></label>
              </>}
              <label className="grid gap-1">Chèn ảnh vào phần này (JPG, PNG, WebP, tối đa 8 MB mỗi ảnh)
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  uploadImages(files, (images) => change({ ...row, images: [...(row.images ?? []), ...images] }));
                }} />
              </label>
              {media.length > 0 && <label className="grid gap-1">Chèn ảnh từ thư viện
                <select value="" onChange={(event) => {
                  const src = event.target.value;
                  if (src && !row.images?.some((item) => item.src === src)) change({ ...row, images: [...(row.images ?? []), { src, alt: "", caption: "" }] });
                }}><option value="">Chọn ảnh</option>{media.map((src, index) => <option value={src} key={src}>Ảnh {index + 1} · {src.slice(-12)}</option>)}</select>
              </label>}
              {(row.images ?? []).map((image, index) => (
                <div className="grid gap-2 rounded border p-3" key={image.src}>
                  <Image src={image.src} alt={image.alt} width={240} height={160} unoptimized className="h-auto w-36 rounded" />
                  <label className="grid gap-1">Tải ảnh thay thế
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) uploadImages([file], ([replacement]) => change({
                        ...row, images: row.images?.map((item, position) => position === index ? { ...item, src: replacement.src } : item),
                      }));
                    }} />
                  </label>
                  {media.length > 0 && <label className="grid gap-1">Thay bằng ảnh trong thư viện
                    <select value="" onChange={(event) => {
                      const src = event.target.value;
                      if (src && !row.images?.some((item) => item.src === src)) change({
                        ...row, images: row.images?.map((item, position) => position === index ? { ...item, src } : item),
                      });
                    }}><option value="">Chọn ảnh</option>{media.map((src, position) => <option key={src} value={src}>Ảnh {position + 1} · {src.slice(-12)}</option>)}</select>
                  </label>}
                  <Field label="Mô tả ảnh" value={image.alt} onChange={(alt) => change({
                    ...row, images: row.images?.map((item, position) => position === index ? { ...item, alt } : item),
                  })} />
                  <Field label="Chú thích ảnh" value={image.caption} onChange={(caption) => change({
                    ...row, images: row.images?.map((item, position) => position === index ? { ...item, caption } : item),
                  })} />
                  <button type="button" className="justify-self-start text-red-700 underline" onClick={() => change({
                    ...row, images: row.images?.filter((_, position) => position !== index),
                  })}>Gỡ ảnh khỏi bài</button>
                </div>
              ))}
            </>} />
          <ListEditor title="Nguồn tham khảo" rows={guide.sources} empty={{ label: "", href: "" }} update={(sources) => guideChange({ sources })}
            render={(row, change) => <><Field label="Tên nguồn" value={row.label} onChange={(label) => change({ ...row, label })} /><Field label="URL" value={row.href} onChange={(href) => change({ ...row, href })} /></>} />
          {guide.status !== "trash" && <button className="justify-self-start text-red-700 underline" type="button" onClick={() => {
            guideChange({ status: "trash" });
            setSelected(null);
          }}>Chuyển vào thùng rác</button>}
      </>}
    </fieldset>
    <div className={styles.savebar}>
      <button className={styles.primary} type="button" disabled={!dirty || busy} onClick={submit}>{busy ? "Đang lưu…" : "Lưu thay đổi"}</button>
      <span role="status">{notice || (dirty ? "Có thay đổi chưa lưu" : "")}</span>
    </div>
    </main>
  </div>;
}
