import { bannerSlideLimit } from "./banner-slides";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { expandGuide } from "@/app/blog/guide-details";
import { guides, type Guide } from "@/app/blog/guides";
import { importedGuides } from "@/app/blog/imported-guides";
import { cleanArticleHtml, maxArticleHtml } from "./article-html";
import { cmsDatabase } from "./cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "./storage-runtime";
import { articleImagePath, feedbackImagePath, storeArticleImage } from "./article-media";
import { defaultSite, homeSections, type CustomerFeedback } from "./content-defaults";

export interface Content {
  site: typeof defaultSite;
  guides: Guide[];
  edition?: number;
}

const edition = 5;
const defaults: Content = { site: defaultSite, guides: [...guides, ...importedGuides].map(expandGuide), edition };
const file = resolve(/* turbopackIgnore: true */ process.env.CONTENT_FILE || ".content/site.json");
const revisionsFile = join(dirname(file), "cms-revisions.json");
const revisionLimit = 10;
let pending = Promise.resolve();

export async function getContent(): Promise<Content> {
  return (await readContent()).content;
}

async function readContent(): Promise<{ content: Content; version: string }> {
  const db = cmsDatabase();
  const row = db ? await db.prepare("SELECT body, version FROM cms_document WHERE id=1").first<{ body: string; version: string }>() : null;
  const version = row?.version ?? "";
  if (isWorkerRuntime() && !row) return { content: defaults, version };
  try {
    const stored = JSON.parse(row?.body ?? await readFile(/* turbopackIgnore: true */ file, "utf8")) as Content;
    stored.site = {
      ...defaultSite,
      ...stored.site,
      facebook: stored.site.facebook ?? defaultSite.facebook,
      feedback: (stored.edition ?? 0) >= 4
        ? stored.site.feedback ?? []
        : [...(stored.site.feedback ?? []), ...defaultSite.feedback].slice(0, 200),
      copy: { ...defaultSite.copy, ...stored.site.copy },
    };
    if (stored.edition === edition) return { content: stored, version };
    stored.guides = stored.guides.map(expandGuide);
    if (stored.edition === 3 || stored.edition === 4) return { content: { ...stored, edition }, version };
    const { site } = stored;
    if (stored.edition !== 2 && site.phoneNumber.replace(/\D/g, "") === "0900000000") site.phoneNumber = defaultSite.phoneNumber;
    if (stored.edition !== 2 && site.copy.image === "/images/cam-van-passport.webp") {
      site.copy.image = defaultSite.copy.image;
      site.copy.imageAlt = defaultSite.copy.imageAlt;
    }
    const updates: Record<string, string> = {
      "Chuẩn bị và nộp hồ sơ từ xa với hướng dẫn từng bước. Có gói làm nhanh 3 ngày tùy hồ sơ.": "Cẩm Vân hỗ trợ chuẩn bị và nộp hồ sơ hộ chiếu trực tuyến trên toàn quốc, từ cấp lần đầu đến cấp lại.",
      "Hỗ trợ cấp mới, cấp lại và kiểm tra điều kiện áp dụng gói làm nhanh 3 ngày.": "Tư vấn cấp mới, cấp lại và hướng dẫn nộp hồ sơ trực tuyến theo từng trường hợp.",
      "Cho Cẩm Vân biết ngày bạn cần nhận hộ chiếu và tình trạng hồ sơ. Chúng tôi sẽ trao đổi về khả năng áp dụng gói làm nhanh 3 ngày và chi phí trước khi bạn quyết định.": "Nếu đã có lịch khởi hành, hãy cho Cẩm Vân biết ngày cần hộ chiếu và tình trạng hồ sơ để được tư vấn phương án phù hợp.",
      "Hộ chiếu Cẩm Vân | Hộ chiếu online toàn quốc, làm nhanh 3 ngày": "Hộ chiếu Cẩm Vân | Làm hộ chiếu nhanh online toàn quốc",
      "Hỗ trợ làm hộ chiếu online toàn quốc, có gói làm nhanh 3 ngày và tư vấn CCCD.": "Tư vấn làm hộ chiếu nhanh online trên toàn quốc, hỗ trợ cấp mới, cấp lại và hướng dẫn làm CCCD.",
      "Gói làm nhanh 3 ngày áp dụng thế nào?": "Tôi đã có lịch khởi hành. Có thể được tư vấn riêng không?",
      "Hãy cho chúng tôi biết ngày bạn cần hộ chiếu. Cẩm Vân sẽ kiểm tra thông tin hồ sơ và xác nhận khả năng áp dụng gói 3 ngày trước khi bạn lựa chọn.": "Có. Hãy cho Cẩm Vân biết ngày cần nhận hộ chiếu và tình trạng hồ sơ để cùng xem phương án phù hợp.",
      "Cần hộ chiếu gấp trước chuyến đi? Nên hỏi gì trước khi chọn gói 3 ngày": "Cần hộ chiếu trước chuyến đi? Những điều nên hỏi khi cần gấp",
      "Xác nhận phạm vi gói dịch vụ": "Trao đổi về thời gian dự kiến",
      "Khả năng áp dụng gói 3 ngày được trao đổi theo từng hồ sơ. Kết quả và thời hạn giải quyết chính thức do cơ quan có thẩm quyền xác định.": "Nếu cần hộ chiếu gấp, hãy trao đổi về phương án phù hợp với hồ sơ và lịch đi của bạn. Kết quả và thời hạn giải quyết chính thức do cơ quan có thẩm quyền xác định.",
      "Mốc 3 ngày bắt đầu tính từ lúc nào?": "Thời gian dự kiến được tính từ thời điểm nào?",
      "Làm hộ chiếu": "Làm hộ chiếu nhanh",
      "Hộ chiếu online toàn quốc": "Làm hộ chiếu nhanh toàn quốc",
      "Hộ chiếu online toàn quốc và CCCD.": "Hỗ trợ làm hộ chiếu nhanh toàn quốc và tư vấn CCCD."
    };
    const revised = JSON.parse(JSON.stringify(stored, (key, value: unknown) => {
      if (key === "fastLabel" || key === "fastValue") return undefined;
      return typeof value === "string" && Object.hasOwn(updates, value) ? updates[value] : value;
    })) as Content;
    if (stored.edition === 1 || stored.edition === 2) return { content: { ...revised, edition }, version };
    const existing = new Set(revised.guides.map(({ slug }) => slug));
    return { content: { ...revised, guides: [...revised.guides, ...importedGuides.filter(({ slug }) => !existing.has(slug)).map(expandGuide)], edition }, version };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { content: defaults, version };
    throw error;
  }
}

export function revision(content: Content) {
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function string(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 10000;
}

function list(value: unknown, predicate: (item: unknown) => boolean): value is unknown[] {
  return Array.isArray(value) && value.length <= 200 && value.every(predicate);
}

function link(value: unknown) {
  return string(value) && /^https?:\/\/[^\s]+$/i.test(value);
}

function guide(value: unknown) {
  if (!record(value)) return false;
  const incomplete = value.status === "draft" || value.status === "trash";
  const body = (input: unknown) => incomplete ? typeof input === "string" && input.length <= 10000 : string(input);
  return string(value.slug) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)
    && (value.topic === "Hộ chiếu" || value.topic === "CCCD")
    && body(value.title) && body(value.description)
    && (value.status === undefined || ["draft", "published", "scheduled", "trash"].includes(String(value.status)))
    && (value.publishAt === undefined || (typeof value.publishAt === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value.publishAt) && Number.isFinite(Date.parse(value.publishAt))))
    && (value.status !== "scheduled" || value.publishAt !== undefined)
    && (value.seoTitle === undefined || (typeof value.seoTitle === "string" && value.seoTitle.length <= 200))
    && (value.seoDescription === undefined || (typeof value.seoDescription === "string" && value.seoDescription.length <= 500))
    && (value.sourceImages === undefined || (list(value.sourceImages, (entry) => record(entry)
      && typeof entry.src === "string" && entry.src.length <= 2000 && /^https:\/\/[^\s]+$/.test(entry.src)
      && typeof entry.alt === "string" && entry.alt.length <= 300) && value.sourceImages.length <= 30))
    && (value.priority === undefined || (typeof value.priority === "number" && Number.isInteger(value.priority) && value.priority >= 1 && value.priority <= 9999))
    && list(value.sections, (section) => record(section) && body(section.title) && typeof section.text === "string" && section.text.length <= 10000
      && (section.html === undefined || (typeof section.html === "string" && section.html.length <= maxArticleHtml))
      && (incomplete || (section.html !== undefined ? /<img\s|[^\s]/i.test(cleanArticleHtml(section.html).replace(/<(?!img\b)[^>]*>/gi, "")) : string(section.text)))
      && (section.items === undefined || list(section.items, string))
      && (section.images === undefined || list(section.images, (image) => record(image)
        && typeof image.src === "string" && articleImagePath.test(image.src)
        && typeof image.alt === "string" && image.alt.length <= 300
        && typeof image.caption === "string" && image.caption.length <= 500))) && (incomplete || value.sections.length > 0)
    && list(value.sources, (source) => record(source) && string(source.label) && link(source.href));
}

function image(value: unknown) {
  return typeof value === "string" && (
    /^\/(?!\/)[a-z0-9/_-]+\.(webp|png|jpe?g|avif)$/i.test(value)
    || (value.length <= 560000 && /^data:image\/(?:webp|png|jpeg|avif);base64,[a-z0-9+/]+={0,2}$/i.test(value))
  );
}

function publicOrigin(value: unknown) {
  if (typeof value !== "string" || !/^https?:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(value)) return false;
  return URL.canParse(value);
}

function validContent(value: unknown): value is Content {
  if (!record(value) || !record(value.site) || !list(value.guides, guide)) return false;
  const site = value.site;
  const copy = site.copy;
  const announcement = site.announcement;
  const layout = site.homeLayout;
  const slugs = value.guides.map((entry) => (entry as Guide).slug);
  if (new Set(slugs).size !== slugs.length || !record(copy)) return false;
  return list(layout, (entry) => record(entry) && typeof entry.key === "string"
    && Object.hasOwn(homeSections, entry.key) && typeof entry.visible === "boolean")
    && layout.length === Object.keys(homeSections).length
    && new Set(layout.map((entry) => (entry as { key: string }).key)).size === layout.length
    && record(announcement) && typeof announcement.enabled === "boolean"
    && typeof announcement.message === "string" && announcement.message.length <= 400
    && typeof announcement.label === "string" && announcement.label.length <= 80
    && (!announcement.enabled || Boolean(announcement.message.trim()))
    && typeof announcement.href === "string" && /^(?:https:\/\/[^\s]+|\/(?![\/\\])[^\s\\]*)$/.test(announcement.href)
    && publicOrigin(site.publicUrl)
    && Object.keys(defaultSite.copy).every((key) => key === "image" || string(copy[key]))
    && image(copy.image)
    && (site.bannerSlides === undefined || (list(site.bannerSlides, (slide) => record(slide)
      && typeof slide.src === "string" && image(slide.src) && !feedbackImagePath.test(slide.src)
      && typeof slide.alt === "string" && slide.alt.length <= 300 && typeof slide.poster === "boolean")
      && site.bannerSlides.length >= 1 && site.bannerSlides.length <= bannerSlideLimit
      && new Set(site.bannerSlides.map((slide) => (slide as { src: string }).src)).size === site.bannerSlides.length))
    && Object.entries(defaultSite).every(([key, item]) => typeof item !== "string" || string(site[key]))
    && typeof site.facebook === "string" && /^https:\/\/(?:www\.)?facebook\.com\/[^\s]+$/i.test(site.facebook)
    && typeof site.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)
    && typeof site.phoneNumber === "string" && /^\+?[0-9 ()-]{7,24}$/.test(site.phoneNumber)
    && list(site.navigation, (row) => Array.isArray(row) && row.length === 2
      && string(row[0]) && typeof row[1] === "string" && ["#dich-vu", "#ho-so", "#quy-trinh", "#cau-hoi"].includes(row[1]))
    && list(site.steps, (row) => record(row) && string(row.title) && string(row.text))
    && list(site.passportCases, (row) => record(row) && string(row.title) && string(row.text)
      && typeof row.slug === "string" && (row.slug === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)))
    && list(site.feedback, (row) => record(row) && string(row.name) && string(row.message)
      && (row.image === undefined || (typeof row.image === "string" && feedbackImagePath.test(row.image)))
      && (row.phone === undefined || (typeof row.phone === "string" && normalizeFeedbackPhone(row.phone) !== undefined))
      && (row.sample === undefined || row.sample === true)
      && (row.rating === undefined || validRating(row.rating))
      && (row.status === undefined || row.status === "pending" || row.status === "approved"))
    && list(site.questions, (row) => Array.isArray(row) && row.length === 2 && row.every(string));
}

function normalizeFeedbackPhone(value: string) {
  if (!/^\+?[0-9 .()-]{9,20}$/.test(value)) return undefined;
  const digits = value.replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
  return /^0\d{9}$/.test(digits) ? digits : undefined;
}

function validRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

function serialize<T>(write: () => Promise<T>) {
  const operation = pending.then(write);
  pending = operation.then(() => undefined, () => undefined);
  return operation;
}

async function persist(content: Content) {
  await writeJson(file, content);
}

async function writeJson(target: string, value: unknown) {
  await mkdir(dirname(target), { recursive: true });
  const temp = target + "." + randomUUID();
  try {
    await writeFile(temp, JSON.stringify(value, null, 2), { encoding: "utf8", mode: 0o600 });
    await rename(temp, target);
  } finally {
    await rm(temp, { force: true });
  }
}

interface ContentRevision { id: string; date: string; content: Content }

async function readRevisions(): Promise<ContentRevision[]> {
  const db = cmsDatabase();
  if (db) return (await db.prepare("SELECT id, created AS date, body FROM cms_history ORDER BY created DESC, rowid DESC LIMIT 10").all<{id:string;date:string;body:string}>()).results.map(({id,date,body}) => ({id,date,content:JSON.parse(body) as ContentRevision["content"]}));
  if (isWorkerRuntime()) return [];
  try { return JSON.parse(await readFile(/* turbopackIgnore: true */ revisionsFile, "utf8")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function contentHistory() {
  const db = cmsDatabase();
  if (db) return (await db.prepare("SELECT id, created AS date FROM cms_history ORDER BY created DESC, rowid DESC LIMIT 10").all<{id:string;date:string}>()).results;
  return (await readRevisions()).map(({ id, date }) => ({ id, date }));
}

export async function recoverRevision(id: string) {
  const historical = (await readRevisions()).find((entry) => entry.id === id);
  if (!historical) return null;
  const current = await getContent();
  const site = { ...current.site, ...historical.content.site,
    bannerSlides: historical.content.site.bannerSlides,
    copy: { ...current.site.copy, ...historical.content.site.copy }, feedback: current.site.feedback };
  return { ...current, site, guides: historical.content.guides };
}

export async function saveContent(payload: unknown, expected: string): Promise<{ error: string } | { revision: string }> {
  if (isWorkerRuntime() && !cmsDatabase()) return { error: persistentStorageRequired };
  if (!validContent(payload)) return { error: "Nội dung không hợp lệ. Kiểm tra trường bắt buộc, đường dẫn ảnh, liên kết và slug trùng." };
  return serialize(async () => {
    const { content: previous, version } = await readContent();
    if (revision(previous) !== expected) return { error: "Nội dung đã thay đổi. Hãy tải lại trang trước khi lưu." };
    const content = { ...payload, edition };
    const db = cmsDatabase();
    const snapshot = { id: randomUUID(), date: new Date().toISOString(), content: { ...previous, site: { ...previous.site, feedback: [] } } };
    if (db) {
      const token = randomUUID();
      const results = await db.batch([
        db.prepare("INSERT INTO cms_document VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version,body=excluded.body WHERE cms_document.version=?").bind(token, JSON.stringify(content), version),
        db.prepare("INSERT INTO cms_history SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM cms_document WHERE version=?)").bind(snapshot.id, snapshot.date, JSON.stringify(snapshot.content), token),
        db.prepare("DELETE FROM cms_history WHERE id IN (SELECT id FROM cms_history ORDER BY created DESC, rowid DESC LIMIT -1 OFFSET 10)"),
      ]);
      return results[0].meta.changes ? { revision: revision(content) } : { error: "Nội dung đã thay đổi. Hãy tải lại trang trước khi lưu." };
    }
    const revisions = await readRevisions();
    await persist(content);
    try { await writeJson(revisionsFile, [snapshot, ...revisions].slice(0, revisionLimit)); }
    catch (error) { console.error("Could not write CMS revision", error); }
    return { revision: revision(content) };
  });
}

export async function queueFeedback(name: string, phoneInput: string, message: string, rating: number, photo?: File) {
  if (isWorkerRuntime() && !cmsDatabase()) return persistentStorageRequired;
  const phone = normalizeFeedbackPhone(phoneInput);
  if (!phone) return "Vui lòng nhập số điện thoại Việt Nam hợp lệ.";
  if (!name || name.length > 60 || message.length < 10 || message.length > 800 || !validRating(rating)) {
    return "Nhập tên hiển thị, chọn số sao và viết nhận xét từ 10 đến 800 ký tự.";
  }
  return serialize(async () => {
    const { content, version } = await readContent();
    const feedback = content.site.feedback;
    if (feedback.some((entry) => entry.phone === phone && entry.name === name && entry.message === message && entry.rating === rating)) return "";
    if (feedback.length >= 200) {
      return "Hệ thống đang có nhiều phản hồi. Bạn có thể gửi qua Zalo.";
    }
    const image = photo ? await storeArticleImage(photo, "feedback") : undefined;
    if (photo && !image) return "Ảnh phải là JPG, PNG hoặc WebP và tối đa 900 KB.";
    const entry: CustomerFeedback = { name, phone, message, rating, image, status: "approved" };
    const updated = { ...content, site: { ...content.site, feedback: [entry, ...feedback] } };
    const db = cmsDatabase();
    if (db) {
      const result = await db.prepare("INSERT INTO cms_document VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version,body=excluded.body WHERE cms_document.version=?").bind(randomUUID(), JSON.stringify(updated), version).run();
      return result.meta.changes ? "" : "Dữ liệu vừa thay đổi. Vui lòng gửi lại đánh giá.";
    }
    await persist(updated);
    return "";
  });
}
