import { SiteFooter } from "../site-footer";
import Link from "next/link";
import { ScrollEffects } from "../scroll-effects";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { orderGuides, publishedGuides } from "@/lib/guide-order";
import styles from "./blog.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  return { title: site.copy.blog + " | " + site.copy.footerName, description: site.blogDescription, alternates: { canonical: "/blog" } };
}

export default async function Blog() {
  const { site, guides: allGuides } = await getContent();
  const guides = publishedGuides(allGuides);
  return (
    <>
      <main className={styles.shell}>
        <ScrollEffects />
        <header className={`${styles.heading} ${styles.indexHero}`}>
          <Link href="/">← {site.copy.footerName}</Link>
          <h1>{site.copy.blog}</h1>
          <p>{site.blogDescription}</p>
        </header>
        <section className={styles.group} aria-label="Danh sách bài viết">
          <div className={styles.grid}>
            {orderGuides(guides).map((guide) => (
              <article className={styles.card} key={guide.slug} data-scroll-reveal>
                <p className={styles.cardTopic}>{guide.topic}</p>
                <h2><Link href={"/blog/" + guide.slug}>{guide.title}</Link></h2>
                <p>{guide.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter site={site} />
    </>
  );
}
