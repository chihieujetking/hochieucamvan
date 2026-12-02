import Link from "next/link";
import { ScrollEffects } from "../scroll-effects";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import styles from "./blog.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  return { title: site.copy.blog + " | " + site.copy.footerName, description: site.blogDescription };
}

export default async function Blog() {
  const { site, guides } = await getContent();
  return (
    <main className={styles.shell}>
      <ScrollEffects />
      <header className={`${styles.heading} ${styles.indexHero}`}>
        <Link href="/">← {site.copy.footerName}</Link>
        <h1>{site.copy.blog}</h1>
        <p>{site.blogDescription}</p>
      </header>
      {(["Hộ chiếu", "CCCD"] as const).filter((topic) => guides.some((guide) => guide.topic === topic)).map((topic) => (
        <section className={styles.group} key={topic}>
          <h2>{topic}</h2>
          <div className={styles.grid}>
            {guides.filter((guide) => guide.topic === topic).map((guide) => (
              <article className={styles.card} key={guide.slug} data-scroll-reveal>
                <h3><Link href={`/blog/${guide.slug}`}>{guide.title}</Link></h3>
                <p>{guide.description}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
