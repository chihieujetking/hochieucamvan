import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const folder = join(dirname(resolve(/* turbopackIgnore: true */ process.env.CONTENT_FILE || ".content/site.json")), "blog-media");
export const imageLimit = 8 * 1024 * 1024;
const mediaType: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

function extension(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
}

export async function storeArticleImage(file: File) {
  if (file.size === 0 || file.size > imageLimit) return undefined;
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = extension(buffer);
  if (!ext) return undefined;
  const name = randomUUID() + "." + ext;
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, name), buffer, { flag: "wx", mode: 0o600 });
  return "/blog/media/" + name;
}

export const articleImagePath = /^\/blog\/media\/[a-f0-9-]{36}\.(png|jpg|webp)$/;

export async function readArticleImage(name: string) {
  const match = articleImagePath.exec("/blog/media/" + name);
  if (!match) return undefined;
  try {
    const bytes = await readFile(/* turbopackIgnore: true */ join(folder, name));
    return { bytes: new Uint8Array(bytes), type: mediaType[match[1]] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function listArticleImages() {
  try {
    return (await readdir(/* turbopackIgnore: true */ folder)).map((name) => "/blog/media/" + name).filter((url) => articleImagePath.test(url));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
