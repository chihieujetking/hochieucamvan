import { NextRequest, NextResponse } from "next/server";
import { recordVisit } from "@/lib/visit-counts";

const name = "camvan-visit";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host || (origin !== "https://" + host && origin !== "http://" + host)) {
    return new Response(null, { status: 403 });
  }

  const isNew = request.cookies.get(name)?.value !== "1";
  const totals = await recordVisit(isNew);
  const response = NextResponse.json(totals, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(name, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    maxAge: 30 * 60,
    path: "/",
  });
  return response;
}
