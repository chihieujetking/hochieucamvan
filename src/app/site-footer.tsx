import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { enabledHomeLinks } from "@/lib/content-defaults";
import type { Content } from "@/lib/content";
import { VisitStats } from "./visit-stats";
import styles from "./site-footer.module.css";

export function SiteFooter({ site }: { site: Content["site"] }) {
  const { copy, email, facebook, phoneNumber } = site;
  const navigation = enabledHomeLinks(site.homeLayout, site.navigation);
  const serviceHref = site.homeLayout.some(({ key, visible }) => key === "services" && visible) ? "/#dich-vu" : "/#lien-he";
  const telephone = "tel:" + phoneNumber.replace(/[^+0-9]/g, "");
  const zalo = "https://zalo.me/" + phoneNumber.replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
  const year = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric" }).format(new Date());

  return (
    <footer className={styles.footer} id="lien-he">
      <div className={styles.wrap}>
        <div className={styles.columns}>
          <div>
            <Link href="/" className={styles.brand}>{copy.footerName}</Link>
            <p>{copy.footerText}</p>
          </div>
          <div>
            <h2>{copy.services}</h2>
            <ul><li><Link href={serviceHref}>{copy.passport}</Link></li><li><Link href={serviceHref}>{copy.identity}</Link></li></ul>
          </div>
          <nav aria-label="Liên kết chân trang">
            <h2>Liên kết nhanh</h2>
            <ul>
              {navigation.map(([label, href], index) => <li key={index}><Link href={"/" + href}>{label}</Link></li>)}
              <li><Link href="/blog">{copy.blogNav}</Link></li>
            </ul>
          </nav>
          <div>
            <h2>{copy.contactNav}</h2>
            <ul className={styles.contact}>
              <li><a href={telephone}><Phone size={15} aria-hidden="true" />{phoneNumber}</a></li>
              <li><a href={"mailto:" + email}><Mail size={15} aria-hidden="true" />{email}</a></li>
              <li className={styles.social}>
                <a className={styles.zalo} href={zalo} aria-label="Nhắn qua Zalo" target="_blank" rel="noopener noreferrer">Zalo</a>
                <a className={styles.facebook} href={facebook} aria-label="Mở Facebook" target="_blank" rel="noopener noreferrer">f</a>
              </li>
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>
          <small>© {year} {copy.footerName}. Bảo lưu mọi quyền.</small>
          <VisitStats />
        </div>
      </div>
    </footer>
  );
}
