"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { VisitTotals } from "@/lib/visit-counts";
import styles from "./visit-stats.module.css";

const format = new Intl.NumberFormat("vi-VN");
let request: Promise<VisitTotals | null> | undefined;

function fetchTotals() {
  if (!request) {
    request = fetch("/api/visits", { method: "POST", cache: "no-store" })
      .then((response) => response.ok ? response.json() as Promise<VisitTotals> : null)
      .catch(() => null)
      .finally(() => { request = undefined; });
  }
  return request;
}

export function VisitStats() {
  const pathname = usePathname();
  const isPublic = pathname === "/" || pathname === "/blog" || pathname.startsWith("/blog/");
  const [totals, setTotals] = useState<VisitTotals | null>(null);

  useEffect(() => {
    if (!isPublic) return;
    let active = true;
    void fetchTotals().then((data) => {
      if (data && active) setTotals(data);
    });
    return () => { active = false; };
  }, [pathname, isPublic]);

  if (!isPublic || !totals) return null;

  return (
    <aside className={styles.strip} aria-label="Lượt ghé website">
      <span aria-hidden="true">Lượt ghé</span>
      <dl>
        <div><dt>Hôm nay</dt><dd>{format.format(totals.day)}</dd></div>
        <div><dt>Tuần này</dt><dd>{format.format(totals.week)}</dd></div>
        <div><dt>Tháng này</dt><dd>{format.format(totals.month)}</dd></div>
      </dl>
    </aside>
  );
}
