import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { guides, type Guide } from "@/app/blog/guides";
import { importedGuides } from "@/app/blog/imported-guides";
import { defaultSite } from "./content-defaults";

export interface Content {
  site: typeof defaultSite;
  guides: Guide[];
  edition?: number;
}

const edition = 2;
const defaults: Content = { site: defaultSite, guides: [...guides, ...importedGuides], edition };
const file = resolve(/* turbopackIgnore: true */ process.env.CONTENT_FILE || ".content/site.json");
let pending = Promise.resolve();

export async function getContent(): Promise<Content> {
  try {
    const stored = JSON.parse(await readFile(/* turbopackIgnore: true */ file, "utf8")) as Content;
    if (stored.edition === edition) return stored;
    const { site } = stored;
    if (site.phoneNumber.replace(/\D/g, "") === "0900000000") site.phoneNumber = defaultSite.phoneNumber;
    if (site.copy.image === "/images/cam-van-passport.webp") {
      site.copy.image = defaultSite.copy.image;
      site.copy.imageAlt = defaultSite.copy.imageAlt;
    }
    if (stored.edition === 1) return { ...stored, edition };
    const existing = new Set(stored.guides.map(({ slug }) => slug));
    return { ...stored, guides: [...stored.guides, ...importedGuides.filter(({ slug }) => !existing.has(slug))], edition };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return defaults;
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
  return string(value.slug) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)
    && (value.topic === "Hộ chiếu" || value.topic === "CCCD")
    && string(value.title) && string(value.description)
    && list(value.sections, (section) => record(section) && string(section.title) && string(section.text)
      && (section.items === undefined || list(section.items, string))) && value.sections.length > 0
    && list(value.sources, (source) => record(source) && string(source.label) && link(source.href));
}

function image(value: unknown) {
  return typeof value === "string" && (
    /^\/(?!\/)[a-z0-9/_-]+\.(webp|png|jpe?g|avif)$/i.test(value)
    || (value.length <= 560000 && /^data:image\/(?:webp|png|jpeg|avif);base64,[a-z0-9+/]+={0,2}$/i.test(value))
  );
}

function validContent(value: unknown): value is Content {
  if (!record(value) || !record(value.site) || !list(value.guides, guide)) return false;
  const site = value.site;
  const copy = site.copy;
  const slugs = value.guides.map((entry) => (entry as Guide).slug);
  if (new Set(slugs).size !== slugs.length || !record(copy)) return false;
  return Object.keys(defaultSite.copy).every((key) => key === "image" || string(copy[key]))
    && image(copy.image)
    && Object.entries(defaultSite).every(([key, item]) => typeof item !== "string" || string(site[key]))
    && typeof site.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)
    && typeof site.phoneNumber === "string" && /^\+?[0-9 ()-]{7,24}$/.test(site.phoneNumber)
    && list(site.navigation, (row) => Array.isArray(row) && row.length === 2
      && string(row[0]) && typeof row[1] === "string" && ["#dich-vu", "#ho-so", "#quy-trinh", "#cau-hoi"].includes(row[1]))
    && list(site.steps, (row) => record(row) && string(row.title) && string(row.text))
    && list(site.passportCases, (row) => record(row) && string(row.title) && string(row.text)
      && typeof row.slug === "string" && (row.slug === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)))
    && list(site.questions, (row) => Array.isArray(row) && row.length === 2 && row.every(string));
}

export async function saveContent(payload: unknown, expected: string): Promise<{ error: string } | { revision: string; error?: undefined }> {
  if (!validContent(payload)) return { error: "Nội dung không hợp lệ. Kiểm tra trường bắt buộc, đường dẫn ảnh, liên kết và slug trùng." };
  const operation = pending.then(async () => {
    if (revision(await getContent()) !== expected) return { error: "Nội dung đã thay đổi. Hãy tải lại trang trước khi lưu." };
    await mkdir(dirname(file), { recursive: true });
    const content = { ...payload, edition };
    const temp = file + "." + randomUUID();
    try {
      await writeFile(temp, JSON.stringify(content, null, 2), { encoding: "utf8", mode: 0o600 });
      await rename(temp, file);
    } finally {
      await rm(temp, { force: true });
    }
    return { revision: revision(content) };
  });
  pending = operation.then(() => undefined, () => undefined);
  return operation;
}
