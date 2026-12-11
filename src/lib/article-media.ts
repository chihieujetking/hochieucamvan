import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { cmsDatabase } from "./cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "./storage-runtime";

const folder = join(dirname(resolve(/* turbopackIgnore: true */ process.env.CONTENT_FILE || ".content/site.json")), "blog-media");
export const imageLimit = 8 * 1024 * 1024;
const mediaType: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

function extension(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
}

export const feedbackImageLimit = 900 * 1024;

export async function storeArticleImage(file: File, purpose: "article" | "feedback" = "article") {
  const db = cmsDatabase();
  if (isWorkerRuntime() && !db) throw new Error(persistentStorageRequired);
  if (file.size === 0 || file.size > (purpose === "feedback" ? feedbackImageLimit : imageLimit)) return undefined;
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = extension(buffer);
  if (!ext) return undefined;
  const name = (purpose === "feedback" ? "review-" : "") + randomUUID() + "." + ext;
  if (db) {
    const parts = [db.prepare("INSERT INTO media VALUES (?)").bind(name)];
    const size = 512 * 1024;
    for (let offset=0; offset<buffer.length; offset+=size) parts.push(db.prepare("INSERT INTO media_chunks VALUES (?,?,?)").bind(name, offset/size, Uint8Array.from(buffer.subarray(offset,offset+size)).buffer));
    await db.batch(parts);
    return "/blog/media/" + name;
  }
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, name), buffer, { flag: "wx", mode: 0o600 });
  return "/blog/media/" + name;
}

export const articleImagePath = /^\/blog\/media\/[a-f0-9-]{36}\.(png|jpg|webp)$/;

export const feedbackImagePath = /^\/blog\/media\/review-[a-f0-9-]{36}\.(png|jpg|webp)$/;

export async function readArticleImage(name: string) {
  const db = cmsDatabase();
  const url = "/blog/media/" + name;
  const match = articleImagePath.exec(url) ?? feedbackImagePath.exec(url);
  if (!match) return undefined;
  if (db) {
    const result = await db.prepare("SELECT hex(bytes) AS bytes FROM media_chunks WHERE name=? ORDER BY position").bind(name).all<{bytes:string}>();
    if (!result.results.length) return undefined;
    const chunks = result.results.map(({bytes}) => Buffer.from(bytes,"hex"));
    return { bytes: Uint8Array.from(Buffer.concat(chunks)), type: mediaType[match[1]] };
  }
  if (isWorkerRuntime()) return undefined;
  try {
    const bytes = await readFile(/* turbopackIgnore: true */ join(folder, name));
    return { bytes: new Uint8Array(bytes), type: mediaType[match[1]] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function listArticleImages() {
  const db = cmsDatabase();
  if (db) return (await db.prepare("SELECT name FROM media WHERE name NOT LIKE 'review-%' ORDER BY rowid DESC").all<{name:string}>()).results.map(({name}) => "/blog/media/" + name);
  if (isWorkerRuntime()) return [];
  try {
    return (await readdir(/* turbopackIgnore: true */ folder)).map((name) => "/blog/media/" + name).filter((url) => articleImagePath.test(url));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
