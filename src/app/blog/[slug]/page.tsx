import Link from "next/link";
import { ScrollEffects } from "../../scroll-effects";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import styles from "../blog.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { site, guides } = await getContent();
  const guide = guides.find((entry) => entry.slug === slug);
  if (!guide) return {};
  return { title: `${guide.title} | ${site.copy.footerName}`, description: guide.description };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const { site, guides } = await getContent();
  const guide = guides.find((entry) => entry.slug === slug);
  if (!guide) notFound();

  const related = guides.filter((entry) => entry.slug !== slug && entry.topic === guide.topic).slice(0, 2);

  return (
    <main className={styles.shell}>
      <ScrollEffects />
      <article className={styles.article}>
        <header className={`${styles.heading} ${styles.articleHero} ${guide.topic === "CCCD" ? styles.identityHero : ""}`}>
          <Link href="/blog">← {site.backToArticles}</Link>
          <p className={styles.topic}>{guide.topic}</p>
          <h1>{guide.title}</h1>
          <p>{guide.description}</p>
        </header>
        <nav className={styles.contents} aria-label="Mục lục bài viết">
          <h2>{site.contents}</h2>
          <ol>
            {guide.sections.map(({ title }, index) => (
              <li key={title}><a href={`#muc-${index + 1}`}>{title}</a></li>
            ))}
          </ol>
        </nav>
        {guide.sections.map(({ title, text, items }, index) => (
          <section className={styles.group} data-scroll-reveal key={title} id={`muc-${index + 1}`}>
            <h2>{title}</h2>
            <p>{text}</p>
            {items && <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
          </section>
        ))}
        {guide.sources.length > 0 && <section className={styles.group}>
          <h2>{site.sources}</h2>
          <ul>{guide.sources.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </section>}
        {related.length > 0 && <section className={styles.group}>
          <h2>{site.related}</h2>
          <ul>{related.map(({ slug, title }) => <li key={slug}><Link href={`/blog/${slug}`}>{title}</Link></li>)}</ul>
        </section>}
        <Link className={styles.cta} href="/#lien-he">{site.copy.consult}</Link>
      </article>
    </main>
  );
}
