import type { Guide } from "@/app/blog/guides";

const connectors = new Set("và hoặc của cho theo với trong trên khi nếu này đó là có được để như từ tại một các bạn hãy trước sau cần".split(" "));
const topics = { "Hộ chiếu": ["hộ chiếu", "passport"], CCCD: ["cccd", "căn cước"] };

function plainText(html: string) {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, " ");
}

function words(text: string) {
  return text.normalize("NFC").toLocaleLowerCase("vi").match(/[\p{L}\p{N}]+/gu) ?? [];
}

function searchText(text: string) {
  return " " + words(text).join(" ") + " ";
}

function countMatches(text: string, phrase: string) {
  const needle = " " + phrase + " ";
  let count = 0;
  for (let start = text.indexOf(needle); start >= 0; start = text.indexOf(needle, start + needle.length - 1)) count++;
  return count;
}

export function articleKeywords(article: Guide, query: string) {
  const headings = article.sections.map(({ title }) => title);
  const sections = article.sections.flatMap(({ title, html, text, items }) => [title, ...(html ? [plainText(html)] : [text, ...(items ?? [])])]);
  const title = searchText(article.seoTitle || article.title);
  const description = searchText(article.seoDescription || article.description);
  const body = sections.map(searchText);
  const candidateSources = [article.title, article.seoTitle ?? "", ...headings, ...sections];
  const candidates = new Set<string>();
  if (query.trim()) {
    for (const item of query.split(/[,\n]+/)) {
      const phrase = words(item).join(" ");
      if (phrase) candidates.add(phrase);
      if (candidates.size >= 20) break;
    }
  } else {
    for (const source of candidateSources) {
      const tokens = words(source);
      for (let index = 0; index < tokens.length && candidates.size < 400; index++) {
        if (connectors.has(tokens[index])) continue;
        for (let size = 2; size <= 6 && index + size <= tokens.length; size++) {
          if (connectors.has(tokens[index + size - 1])) continue;
          const phrase = tokens.slice(index, index + size).join(" ");
          if (topics[article.topic].some((topic) => (" " + phrase + " ").includes(" " + topic + " "))) candidates.add(phrase);
        }
      }
    }
  }
  const results = [...candidates].map((phrase) => ({
    phrase,
    title: countMatches(title, phrase),
    description: countMatches(description, phrase),
    body: body.reduce((count, section) => count + countMatches(section, phrase), 0),
  }));
  if (query.trim()) return results;
  const score = (entry: typeof results[number]) => entry.title * 6 + entry.description * 3 + Math.min(entry.body, 8) + Math.min(words(entry.phrase).length, 4);
  return results.sort((a, b) => score(b) - score(a) || a.phrase.localeCompare(b.phrase, "vi")).slice(0, 18);
}
