import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

export interface VisitTotals {
  day: number;
  week: number;
  month: number;
}

const file = join(dirname(resolve(/* turbopackIgnore: true */ process.env.CONTENT_FILE || ".content/site.json")), "visits.json");
const vietnamOffset = 7 * 60 * 60 * 1000;
let pending = Promise.resolve();

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function countPeriods(daily: Record<string, number>, date: Date): VisitTotals {
  const local = new Date(date.getTime() + vietnamOffset);
  const today = dateKey(local);
  const monthStart = today.slice(0, 7) + "-01";
  local.setUTCDate(local.getUTCDate() - ((local.getUTCDay() + 6) % 7));
  const weekStart = dateKey(local);
  const totals = { day: daily[today] ?? 0, week: 0, month: 0 };

  for (const [key, count] of Object.entries(daily)) {
    if (key >= weekStart && key <= today) totals.week += count;
    if (key >= monthStart && key <= today) totals.month += count;
  }
  return totals;
}

export function recordVisit(increment: boolean, now = new Date()): Promise<VisitTotals> {
  const operation = pending.then(async () => {
    let daily: Record<string, number> = {};
    try {
      daily = JSON.parse(await readFile(/* turbopackIgnore: true */ file, "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }

    if (increment) {
      const key = dateKey(new Date(now.getTime() + vietnamOffset));
      daily[key] = (daily[key] ?? 0) + 1;
      await mkdir(dirname(file), { recursive: true });
      const temporary = file + "." + randomUUID();
      try {
        await writeFile(temporary, JSON.stringify(daily), { flag: "wx", mode: 0o600 });
        await rename(temporary, file);
      } finally {
        await rm(temporary, { force: true });
      }
    }

    return countPeriods(daily, now);
  });

  pending = operation.then(() => undefined, () => undefined);
  return operation;
}
