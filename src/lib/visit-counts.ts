import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { cmsDatabase } from "./cms-d1";
import { isWorkerRuntime, persistentStorageRequired } from "./storage-runtime";

export interface VisitTotals {
  day: number;
  week: number;
  month: number;
}

export interface VisitDay { date: string; total: number }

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

async function readDaily(now = new Date(), lookback = 31): Promise<Record<string, number>> {
  const db = cmsDatabase();
  if (db) {
    const today = dateKey(new Date(now.getTime() + vietnamOffset));
    const since = dateKey(new Date(now.getTime() + vietnamOffset - lookback * 86400000));
    const result = await db.prepare("SELECT day,total FROM visit_daily WHERE day BETWEEN ? AND ?").bind(since,today).all<{day:string;total:number}>();
    return Object.fromEntries(result.results.map(({day,total}) => [day,total]));
  }
  if (isWorkerRuntime()) return {};
  try { return JSON.parse(await readFile(/* turbopackIgnore: true */ file, "utf8")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

export async function visitHistory(now = new Date()): Promise<VisitDay[]> {
  const daily = await readDaily(now, 180);
  const local = now.getTime() + vietnamOffset;
  return Array.from({ length: 181 }, (_, index) => {
    const date = dateKey(new Date(local - (180 - index) * 86400000));
    return { date, total: daily[date] ?? 0 };
  });
}

export function recordVisit(increment: boolean, now = new Date()): Promise<VisitTotals> {
  const db = cmsDatabase();
  if (db) return (async () => {
    if (increment) await db.prepare("INSERT INTO visit_daily VALUES (?,1) ON CONFLICT(day) DO UPDATE SET total=total+1").bind(dateKey(new Date(now.getTime()+vietnamOffset))).run();
    return countPeriods(await readDaily(now),now);
  })();
  if (increment && isWorkerRuntime()) return Promise.reject(new Error(persistentStorageRequired));
  const operation = pending.then(async () => {
    const daily = await readDaily(now);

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
