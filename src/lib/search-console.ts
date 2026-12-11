import "server-only";

export class SearchConsoleError extends Error {}

export interface SearchRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

type SearchReport = {
  status: "ready";
  site: string;
  updated: string;
  start: string;
  end: string;
  current: SearchRow[];
  previous: SearchRow[];
};

const readOnlyScope = "https://www.googleapis.com/auth/webmasters.readonly";
const tokenUrl = "https://oauth2.googleapis.com/token";
let cached: { key: string; until: number; report: Promise<SearchReport> } | undefined;

function encode(value: string | ArrayBuffer) {
  return (typeof value === "string" ? Buffer.from(value, "utf8") : Buffer.from(value)).toString("base64url");
}

async function accessToken(email: string, privateKey: string) {
  const seconds = Math.floor(Date.now() / 1000);
  const data = [encode(JSON.stringify({ alg: "RS256", typ: "JWT" })), encode(JSON.stringify({
    iss: email, scope: readOnlyScope, aud: tokenUrl, iat: seconds, exp: seconds + 3600,
  }))].join(".");
  const bytes = Uint8Array.from(Buffer.from(privateKey.replace(/-----[^-]+-----|\s/g, ""), "base64"));
  const key = await crypto.subtle.importKey("pkcs8", bytes, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(data));
  const response = await fetch(tokenUrl, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: data + "." + encode(signature) }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) throw new SearchConsoleError("Google từ chối xác thực. Hãy kiểm tra cấu hình tài khoản dịch vụ.");
  const { access_token } = await response.json() as { access_token?: string };
  if (!access_token) throw new SearchConsoleError("Google chưa cấp quyền đọc dữ liệu.");
  return access_token;
}

async function loadReport(site: string, email: string, privateKey: string): Promise<SearchReport> {
  const token = await accessToken(email, privateKey);
  const today = new Date().toISOString().slice(0, 10);
  const date = (days: number) => new Date(Date.parse(today) - days * 86400000).toISOString().slice(0, 10);
  const start = date(30);
  const end = date(3);
  async function query(startDate: string, endDate: string) {
    const response = await fetch("https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(site) + "/searchAnalytics/query", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ startDate, endDate, dimensions: ["page", "query"], rowLimit: 1000, dataState: "final", type: "web" }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.status === 403) throw new SearchConsoleError("Tài khoản dịch vụ chưa có quyền đọc thuộc tính Search Console hoặc API chưa được bật.");
    if (!response.ok) throw new SearchConsoleError("Không đồng bộ được Search Console (HTTP " + response.status + ").");
    return ((await response.json()) as { rows?: SearchRow[] }).rows ?? [];
  }

  const [current, previous] = await Promise.all([query(start, end), query(date(58), date(31))]);
  return { status: "ready", site, updated: new Date().toISOString(), start, end, current, previous };
}

export async function searchPerformance() {
  const site = process.env.SEARCH_CONSOLE_PROPERTY?.trim();
  const email = process.env.SEARCH_CONSOLE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.SEARCH_CONSOLE_PRIVATE_KEY?.replaceAll("\\n", "\n");
  if (!site || !email || !privateKey) return { status: "unconfigured" as const };
  const key = site + "/" + email;
  if (cached?.key === key && cached.until > Date.now()) return cached.report;
  const entry = { key, until: Date.now() + 60 * 60 * 1000, report: loadReport(site, email, privateKey) };
  cached = entry;
  try {
    return await entry.report;
  } catch (error) {
    if (cached === entry) cached = undefined;
    throw error;
  }
}
