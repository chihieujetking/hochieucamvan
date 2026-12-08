import { isWorkerRuntime } from "./storage-runtime";
import { Resolver } from "node:dns/promises";
import { Agent, get } from "node:https";
import { isIP } from "node:net";
import { checkServerIdentity } from "node:tls";
import type { Guide } from "@/app/blog/guides";

const maxBytes = 750_000;
const proxy = process.env.ARTICLE_IMPORT_PROXY;
const agent = proxy ? new Agent({ proxyEnv: { HTTPS_PROXY: proxy, NODE_ENV: process.env.NODE_ENV } }) : undefined;

function publicAddress(address: string) {
  if (isIP(address) !== 4) return false;
  const [a, b, c] = address.split(".").map(Number);
  return a > 0 && a < 224 && ![10, 127].includes(a)
    && !(a === 100 && b >= 64 && b <= 127)
    && !(a === 169 && b === 254)
    && !(a === 172 && b >= 16 && b <= 31)
    && !(a === 192 && ([0, 168].includes(b) || (b === 88 && c === 99)))
    && !(a === 198 && ([18, 19].includes(b) || (b === 51 && c === 100)))
    && !(a === 203 && b === 0 && c === 113);
}

function sourceUrl(input: string) {
  if (input.length > 2000) throw new Error("Đường dẫn quá dài.");
  const url = new URL(input);
  if (url.protocol !== "https:" || url.port || url.username || url.password
    || isIP(url.hostname) || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(url.hostname)) {
    throw new Error("Chỉ hỗ trợ URL HTTPS công khai.");
  }
  url.hash = "";
  return url;
}

async function download(url: URL, redirects = 0): Promise<{ html: string; url: URL }> {
  if (isWorkerRuntime()) {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(9000), headers: { Accept: "text/html" } });
    const location = response.headers.get("location");
    if ([301, 302, 303, 307, 308].includes(response.status) && location) {
      await response.body?.cancel();
      if (redirects >= 2) throw new Error("Trang nguồn chuyển hướng quá nhiều lần.");
      return download(sourceUrl(new URL(location, url).href), redirects + 1);
    }
    if (!response.ok || !/^text\/html(?:;|$)/i.test(response.headers.get("content-type") ?? "") || !response.body) {
      await response.body?.cancel();
      throw new Error("Trang nguồn chưa trả về HTML công khai.");
    }
    const reader = response.body.getReader();
    let size = 0;
    const decoder = new TextDecoder();
    let html = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) { await reader.cancel(); throw new Error("Trang nguồn lớn hơn giới hạn tải."); }
      html += decoder.decode(value, { stream: true });
    }
    return { html: html + decoder.decode(), url };
  }
  const resolver = new Resolver({ timeout: 2000, tries: 1 });
  const addresses = await resolver.resolve4(url.hostname);
  if (!addresses.length || !addresses.every(publicAddress)) throw new Error("Chỉ hỗ trợ website công khai.");
  const result = await new Promise<{ html: string } | { redirect: string }>((resolve, reject) => {
    const request = get({
      agent,
      hostname: addresses[0],
      servername: url.hostname,
      checkServerIdentity: (_, certificate) => checkServerIdentity(url.hostname, certificate),
      path: url.pathname + url.search,
      headers: { Host: url.host, Accept: "text/html", "Accept-Encoding": "identity", "User-Agent": "CamVanCMS/1.0" },
      signal: AbortSignal.timeout(9000),
    }, (response) => {
      const status = response.statusCode ?? 0;
      if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
        resolve({ redirect: response.headers.location });
        response.destroy();
        return;
      }
      if (status !== 200 || !/^text\/html(?:;|$)/i.test(response.headers["content-type"] ?? "")) {
        reject(new Error("Trang nguồn chưa trả về nội dung bài viết HTML công khai."));
        response.destroy();
        return;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      response.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > maxBytes) {
          reject(new Error("Trang nguồn lớn hơn giới hạn tải."));
          response.destroy();
          return;
        }
        chunks.push(chunk);
      });
      response.on("aborted", () => reject(new Error("Kết nối tới trang nguồn bị ngắt.")));
      response.on("error", reject);
      response.on("end", () => resolve({ html: Buffer.concat(chunks).toString("utf8") }));
    });
    request.on("error", reject);
  });
  if ("html" in result) return { html: result.html, url };
  if (redirects >= 2) throw new Error("Trang nguồn chuyển hướng quá nhiều lần.");
  return download(sourceUrl(new URL(result.redirect, url).href), redirects + 1);
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—" };

function plain(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&(#(?:x[\da-f]+|\d+)|[a-z]+);/gi, (match, name: string) => {
    if (name.startsWith("#")) {
      const hex = name[1]?.toLowerCase() === "x";
      const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "";
    }
    return Object.hasOwn(entities, name) ? entities[name] : match;
  }).replace(/\s+/g, " ").trim();
}

function attributes(tag: string) {
  const matches = [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)];
  return Object.fromEntries(matches.map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare]));
}

function metadata(html: string, key: string) {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const values = attributes(tag);
    if ([values.name, values.property].includes(key)) return plain(values.content ?? "");
  }
  return "";
}

export function extractArticle(html: string, url: URL, includeBody: boolean): Pick<Guide, "title" | "description" | "sections" | "sources" | "sourceImages"> {
  const cleaned = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript|nav|aside|footer|form)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
  const title = (metadata(cleaned, "og:title") || plain(cleaned.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") || url.hostname).slice(0, 200);
  const description = (metadata(cleaned, "description") || metadata(cleaned, "og:description")).slice(0, includeBody ? 500 : 160);
  const sections: Guide["sections"] = [];
  const article = cleaned.match(/<article\b[^>]*>([\s\S]*?)<\/article\s*>/i)?.[1]
    ?? cleaned.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1];
  const body = includeBody ? article : undefined;
  const sourceImages: NonNullable<Guide["sourceImages"]> = [];
  for (const [tag] of (article ?? "").matchAll(/<img\b[^>]*>/gi)) {
    const { src, "data-src": lazy, alt } = attributes(tag);
    const path = lazy || src;
    if (!path) continue;
    const parsed = URL.parse(path.replaceAll("&amp;", "&"), url);
    if (parsed?.protocol !== "https:" || parsed.username || parsed.password || parsed.href.length > 2000
      || sourceImages.some((image) => image.src === parsed.href)) continue;
    sourceImages.push({ src: parsed.href, alt: plain(alt ?? "").slice(0, 300) });
    if (sourceImages.length === 30) break;
  }
  if (body) {
    let heading = "Nội dung bài viết";
    let paragraphs: string[] = [];
    const flush = () => {
      if (paragraphs.length && sections.length < 35) sections.push({ title: heading, text: paragraphs.join("\n\n").slice(0, 9500) });
      paragraphs = [];
    };
    for (const [, tag, raw] of body.matchAll(/<(h[2-4]|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
      const text = plain(raw);
      if (!text) continue;
      if (/^h/i.test(tag)) { flush(); heading = text.slice(0, 200); }
      else paragraphs.push(text);
      if (sections.length >= 35) break;
    }
    flush();
  }
  return { title, description, sections, sourceImages, sources: [{ label: "Bài viết nguồn · " + url.hostname, href: url.href }] };
}

export async function fetchArticle(input: string, includeBody: boolean) {
  const { html, url } = await download(sourceUrl(input.trim()));
  return extractArticle(html, url, includeBody);
}
