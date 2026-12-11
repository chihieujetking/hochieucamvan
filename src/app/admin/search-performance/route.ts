import { isAdmin } from "../auth";
import { searchPerformance, SearchConsoleError } from "@/lib/search-console";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!await isAdmin()) return Response.json({ error: "Cần đăng nhập quản trị." }, { status: 401, headers });
  try {
    return Response.json(await searchPerformance(), { headers });
  } catch (error) {
    return Response.json({
      error: error instanceof SearchConsoleError ? error.message : "Tạm thời không đọc được Search Console.",
    }, { status: 502, headers });
  }
}
