import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isWorkerRuntime } from "./storage-runtime";

interface Statement {
  bind(...values: (string | number | null | ArrayBuffer)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

interface Database {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<{ meta: { changes: number } }[]>;
}

export function cmsDatabase() {
  if (!isWorkerRuntime()) return undefined;
  return (getCloudflareContext().env as { CAMVAN_DB?: Database }).CAMVAN_DB;
}
