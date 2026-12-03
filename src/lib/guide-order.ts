import { randomInt } from "node:crypto";
import type { Guide } from "@/app/blog/guides";

export function publishedGuides(guides: Guide[], now = Date.now()) {
  return guides.filter(({ status, publishAt }) => status === undefined || status === "published"
    || (status === "scheduled" && publishAt !== undefined && Date.parse(publishAt) <= now));
}

export function orderGuides(guides: Guide[]) {
  const priority = guides.filter((guide) => guide.priority !== undefined)
    .sort((first, second) => (first.priority ?? 0) - (second.priority ?? 0));
  const random = guides.filter((guide) => guide.priority === undefined);
  for (let index = random.length - 1; index > 0; index -= 1) {
    const other = randomInt(index + 1);
    [random[index], random[other]] = [random[other], random[index]];
  }
  return [...priority, ...random];
}
