import { articleKeywords } from "./article-keywords";
import type { Guide } from "@/app/blog/guides";

function cells(line: string) {
  const fields: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      fields.push(value.trim());
      value = "";
    } else {
      value += char;
    }
  }
  return [...fields, value.trim()];
}

export function readTrendsCsv(csv: string) {
  const rows = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((row) => row.trim()).map(cells);
  const dataStart = rows.findIndex(([date]) => /^\d{4}-\d{2}(?:-\d{2}(?:[ T]\d{2}:\d{2})?)?(?:\s|$)/.test(date));
  if (dataStart < 1) throw new Error("Hãy tải CSV từ biểu đồ Mức độ quan tâm theo thời gian trong Google Trends.");
  const [dateLabel, ...labels] = rows[dataStart - 1];
  if (!dateLabel || !labels.length || labels.length > 5) throw new Error("CSV cần chứa từ 1 đến 5 cụm từ trong cùng một biểu đồ.");
  const data = rows.slice(dataStart).filter(([date]) => /^\d{4}-\d{2}/.test(date));
  const size = Math.min(4, Math.floor(data.length / 2));
  if (!size) throw new Error("Cần ít nhất hai mốc thời gian để so sánh.");
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return labels.map((label, index) => {
    const term = label.replace(/:\s*\([^)]*\)$/, "").trim();
    const values = data.slice(-size * 2).map((row) => {
      const value = row[index + 1]?.replace(/^</, "");
      if (!value || !/^\d{1,3}$/.test(value) || Number(value) > 100) throw new Error("CSV có chỉ số thiếu hoặc sai định dạng.");
      return row[index + 1] === "<1" ? 0.5 : Number(value);
    });
    if (!term) throw new Error("CSV thiếu tên cụm từ.");
    const recent = average(values.slice(-size));
    const prior = average(values.slice(0, size));
    return { term, recent, change: recent - prior, size };
  }).sort((a, b) => b.change - a.change || b.recent - a.recent);
}

export function trendCoverage(article: Guide, term: string) {
  return articleKeywords(article, term)[0];
}
