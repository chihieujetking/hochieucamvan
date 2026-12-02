"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import type { Content } from "@/lib/content";
import type { Guide } from "@/app/blog/guides";
import { save } from "./actions";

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
} satisfies Record<Exclude<keyof Content["site"], "copy" | "feedback" | "navigation" | "steps" | "passportCases" | "questions">, string>;

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 font-medium">
    {label}
    <textarea className="rounded border p-2 font-normal" rows={value.length > 90 ? 3 : 1} value={value} onChange={(event) => onChange(event.target.value)} />
  </label>;
}

function ListEditor<T>({ title, rows, empty, update, render }: {
  title: string; rows: T[]; empty: T; update: (rows: T[]) => void;
  render: (row: T, change: (row: T) => void) => React.ReactNode;
}) {
  return <fieldset className="grid gap-3 rounded border p-4">
    <legend className="px-2 font-semibold">{title}</legend>
    {rows.map((row, index) => <div key={index} className="grid gap-3 rounded border p-3">
      {render(row, (updated) => update(rows.map((value, position) => position === index ? updated : value)))}
      <button type="button" className="justify-self-start text-red-700 underline" onClick={() => update(rows.filter((_, position) => position !== index))}>Xóa mục {index + 1}</button>
    </div>)}
    <button type="button" className="justify-self-start underline" onClick={() => update([...rows, empty])}>Thêm mục</button>
  </fieldset>;
}

export function Editor({ initial, initialRevision }: { initial: Content; initialRevision: string }) {
  const [content, setContent] = useState(initial);
  const [version, setVersion] = useState(initialRevision);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<"site" | "blog">("site");
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, startTransition] = useTransition();
  const { site, guides } = content;
  const guide = guides[selected];
  const dirty = content !== saved;

  function siteChange(patch: Partial<Content["site"]>) {
    setContent({ ...content, site: { ...site, ...patch } });
  }

  function guideChange(patch: Partial<Guide>) {
    setContent({ ...content, guides: guides.map((entry, index) => index === selected ? { ...entry, ...patch } : entry) });
  }

  function addGuide() {
    let suffix = guides.length + 1;
    while (guides.some((entry) => entry.slug === "bai-viet-" + suffix)) suffix += 1;
    setContent({ ...content, guides: [...guides, { slug: "bai-viet-" + suffix, title: "", description: "", topic: "Hộ chiếu", sections: [{ title: "", text: "" }], sources: [] }] });
    setSelected(guides.length);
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
      if (images.length) onComplete(images);
      if (failures.length) setNotice("Chưa tải được ảnh: " + failures.join(", "));
      else setNotice("Đã chèn ảnh. Bấm Lưu thay đổi để cập nhật bài.");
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
        setNotice("Đã lưu và cập nhật website.");
      }
    });
  }

  return <div className="grid gap-5">
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={busy} aria-pressed={tab === "site"} className="rounded border px-4 py-2 aria-pressed:bg-emerald-100" onClick={() => setTab("site")}>Nội dung website</button>
      <button type="button" disabled={busy} aria-pressed={tab === "blog"} className="rounded border px-4 py-2 aria-pressed:bg-emerald-100" onClick={() => setTab("blog")}>Bài viết Blog ({guides.length})</button>
    </div>
    <fieldset disabled={busy} className="grid gap-5">
      {tab === "site" ? <>
        <a href="#phan-hoi" className="justify-self-start underline">Đến mục duyệt đánh giá</a>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(siteLabels) as (keyof typeof siteLabels)[]).map((key) =>
            <Field key={key} label={siteLabels[key]} value={site[key]} onChange={(value) => siteChange({ [key]: value })} />)}
          {(Object.keys(copyLabels) as (keyof typeof copyLabels)[]).filter((key) => key !== "image").map((key) =>
            <Field key={key} label={copyLabels[key]} value={site.copy[key]} onChange={(value) => siteChange({ copy: { ...site.copy, [key]: value } })} />)}
        </div>
        <fieldset className="grid gap-3 rounded border p-4">
          <legend className="px-2 font-semibold">Ảnh đầu trang</legend>
          <Field label={copyLabels.image} value={site.copy.image.startsWith("data:") ? "" : site.copy.image}
            onChange={(image) => siteChange({ copy: { ...site.copy, image } })} />
          {site.copy.image.startsWith("data:") && <p>Đang dùng ảnh đã tải lên.</p>}
          <label className="grid gap-1">Tải ảnh JPG, PNG, WebP hoặc AVIF (tối đa 400 KB)
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 400 * 1024 || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
                setNotice("Ảnh vượt quá 400 KB hoặc sai định dạng.");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result !== "string") return;
                const image = reader.result;
                setContent((current) => ({ ...current, site: { ...current.site, copy: { ...current.site.copy, image } } }));
                setNotice("");
              };
              reader.onerror = () => setNotice("Không đọc được ảnh.");
              reader.readAsDataURL(file);
            }} />
          </label>
        </fieldset>
        <ListEditor title="Menu trang chủ" rows={site.navigation} empty={["", "#dich-vu"]} update={(navigation) => siteChange({ navigation })}
          render={([label, href], change) => <>
            <Field label="Tên mục" value={label} onChange={(value) => change([value, href])} />
            <label className="grid gap-1">Mục đích đến
              <select className="rounded border p-2" value={href} onChange={(event) => change([label, event.target.value])}>
                <option value="#dich-vu">Dịch vụ</option><option value="#ho-so">Hồ sơ</option><option value="#quy-trinh">Quy trình</option><option value="#cau-hoi">Câu hỏi</option>
              </select>
            </label>
          </>} />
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
        <section id="phan-hoi" className="grid scroll-mt-4 gap-3">
          <p>{site.feedback.filter(({ status }) => status === "pending").length} đánh giá chờ duyệt. Chọn trạng thái và bấm Lưu thay đổi để cập nhật trang chủ.</p>
          <ListEditor title="Phản hồi khách hàng" rows={site.feedback} empty={{ name: "", message: "", rating: 5, status: "pending" }} update={(feedback) => siteChange({ feedback })}
          render={(row, change) => <>
            {row.sample && <p className="font-semibold text-red-700">Đánh giá mẫu</p>}
            <Field label={row.sample ? "Tên mẫu" : "Tên hiển thị (đã có đồng ý công khai)"} value={row.name} onChange={(name) => change({ ...row, name })} />
            <Field label="Số điện thoại (chỉ quản trị)" value={row.phone ?? ""} onChange={(phone) => change({ ...row, phone: phone.trim() || undefined })} />
            <Field label="Nội dung phản hồi" value={row.message} onChange={(message) => change({ ...row, message })} />
            <label className="grid gap-1">Số sao
              <select className="rounded border p-2" value={row.rating ?? ""} onChange={(event) => change({ ...row, rating: event.target.value ? Number(event.target.value) : undefined })}>
                <option value="">Không có điểm</option>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} sao</option>)}
              </select>
            </label>
            <label className="grid gap-1">Trạng thái
              <select className="rounded border p-2" value={row.status ?? "approved"} onChange={(event) => change({ ...row, status: event.target.value === "approved" ? "approved" : "pending" })}>
                <option value="pending">Chờ duyệt / Ẩn</option>
                <option value="approved">Đã duyệt / Công khai</option>
              </select>
            </label>
          </>} />
        </section>
        <ListEditor title="Câu hỏi thường gặp" rows={site.questions} empty={["", ""]} update={(questions) => siteChange({ questions })}
          render={([q, a], change) => <><Field label="Câu hỏi" value={q} onChange={(value) => change([value, a])} /><Field label="Câu trả lời" value={a} onChange={(value) => change([q, value])} /></>} />
      </> : <>
        <div className="flex flex-wrap gap-3">
          <label className="grid flex-1 gap-1">Chọn bài viết
            <select className="rounded border p-2" value={guide ? selected : ""} onChange={(event) => setSelected(Number(event.target.value))}>
              {!guides.length && <option value="">Chưa có bài viết</option>}
              {guides.map((entry, index) => <option value={index} key={index}>{entry.title || "Bài mới"}</option>)}
            </select>
          </label>
          <button className="self-end rounded border px-4 py-2" type="button" onClick={addGuide}>Thêm bài</button>
        </div>
        {guide && <>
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
          <ListEditor title="Các phần trong bài" rows={guide.sections} empty={{ title: "", text: "" }} update={(sections) => guideChange({ sections })}
            render={(row, change) => <>
              <Field label="Tiêu đề phần" value={row.title} onChange={(title) => change({ ...row, title })} />
              <label className="grid gap-1">Nội dung<textarea className="rounded border p-2" rows={4} value={row.text} onChange={(event) => change({ ...row, text: event.target.value })} /></label>
              <label className="grid gap-1">Các ý gạch đầu dòng (mỗi ý một dòng)<textarea className="rounded border p-2" rows={3} value={row.items?.join("\n") ?? ""} onChange={(event) => change({ ...row, items: event.target.value === "" ? undefined : event.target.value.split("\n") })} /></label>
              <label className="grid gap-1">Chèn ảnh vào phần này (JPG, PNG, WebP, tối đa 8 MB mỗi ảnh)
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  uploadImages(files, (images) => change({ ...row, images: [...(row.images ?? []), ...images] }));
                }} />
              </label>
              {(row.images ?? []).map((image, index) => (
                <div className="grid gap-2 rounded border p-3" key={image.src}>
                  <Image src={image.src} alt={image.alt} width={240} height={160} unoptimized className="h-auto w-36 rounded" />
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
          <button className="justify-self-start text-red-700 underline" type="button" onClick={() => {
            if (!window.confirm("Xóa bài viết này khi lưu?")) return;
            setContent({ guides: guides.filter((_, index) => index !== selected),
              site: { ...site, passportCases: site.passportCases.map((row) => guide.slug && row.slug === guide.slug ? { ...row, slug: "" } : row) } });
            setSelected(0);
          }}>Xóa bài viết</button>
        </>}
      </>}
    </fieldset>
    <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t bg-white py-3">
      <button className="rounded bg-emerald-900 px-4 py-2 text-white disabled:opacity-50" type="button" disabled={!dirty || busy} onClick={submit}>{busy ? "Đang lưu…" : "Lưu thay đổi"}</button>
      <span role="status">{notice || (dirty ? "Có thay đổi chưa lưu" : "")}</span>
    </div>
  </div>;
}
