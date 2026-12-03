import { SiteFooter } from "../../site-footer";
import Link from "next/link";
import Image from "next/image";
import { ScrollEffects } from "../../scroll-effects";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cleanArticleHtml } from "@/lib/article-html";
import { getContent } from "@/lib/content";
import { publishedGuides } from "@/lib/guide-order";
import styles from "../blog.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { site, guides: allGuides } = await getContent();
  const guides = publishedGuides(allGuides);
  const guide = guides.find((entry) => entry.slug === slug);
  if (!guide) return {};
  return { title: guide.seoTitle || guide.title + " | " + site.copy.footerName, description: guide.seoDescription || guide.description, alternates: { canonical: "/blog/" + slug } };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const { site, guides: allGuides } = await getContent();
  const guides = publishedGuides(allGuides);
  const guide = guides.find((entry) => entry.slug === slug);
  if (!guide) notFound();

  const related = guides.filter((entry) => entry.slug !== slug && entry.topic === guide.topic).slice(0, 2);

  return (
    <>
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
          {guide.sections.map(({ title, text, items, images, html }, index) => (
            <section className={styles.group} data-scroll-reveal key={title} id={`muc-${index + 1}`}>
              <h2>{title}</h2>
              {html !== undefined ? <div className={styles.richBody} dangerouslySetInnerHTML={{ __html: cleanArticleHtml(html) }} />
                : text.split(/\n\s*\n/).map((paragraph, position) => <p key={position}>{paragraph}</p>)}
              {images?.map(({ src, alt, caption }) => (
                <figure className={styles.articleImage} key={src}>
                  <Image src={src} alt={alt} width={900} height={600} unoptimized />
                  {caption && <figcaption>{caption}</figcaption>}
                </figure>
              ))}
              {html === undefined && items && <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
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
          <Link className={styles.cta} href="#lien-he">{site.copy.consult}</Link>
        </article>
      </main>
      <SiteFooter site={site} />
    </>
  );
}
