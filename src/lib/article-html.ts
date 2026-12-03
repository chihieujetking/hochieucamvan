import sanitizeHtml from "sanitize-html";

export { MAX_HTML_LENGTH as maxArticleHtml } from "@/app/admin/html-limit";

export function cleanArticleHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "h3", "h4", "h5", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "blockquote",
      "pre", "code", "hr", "a", "figure", "figcaption", "img", "table", "caption", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt"], th: ["scope", "colspan", "rowspan"], td: ["colspan", "rowspan"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => frame.tag === "img" && !/^\/(?:blog\/media\/[a-f0-9-]{36}\.(?:png|jpg|webp)|images\/[a-z0-9_/-]+\.(?:jpe?g|png|webp|avif))$/i.test(frame.attribs.src ?? ""),
  });
}
