import { legacyBannerSlides } from "@/lib/banner-slides";
import Image from "next/image";
import { Fragment } from "react";
import { SiteFooter } from "./site-footer";
import { Banner } from "./banner";
import { FeedbackForm } from "./feedback-form";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, ClipboardList, Clock3, Globe2, IdCard, Menu, Phone, Plus, Send } from "lucide-react";
import { ScrollEffects } from "./scroll-effects";
import { enabledHomeLinks } from "@/lib/content-defaults";
import { getContent } from "@/lib/content";
import { orderGuides, publishedGuides } from "@/lib/guide-order";
import styles from "./home.module.css";

function Navigation({ navigation }: { navigation: string[][] }) {
  return navigation.map(([label, href]) => <a href={href} key={href}>{label}</a>);
}

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

const stepIcons = [Phone, ClipboardList, Send, BadgeCheck];

export default async function Home() {
  const { site, guides: allGuides } = await getContent();
  const guides = publishedGuides(allGuides);
  const { copy, steps, passportCases, questions, phoneNumber } = site;
  const navigation = enabledHomeLinks(site.homeLayout, site.navigation);
  const visible = new Set(site.homeLayout.filter((section) => section.visible).map(({ key }) => key));
  const phone = "tel:" + phoneNumber.replace(/[^+0-9]/g, "");
  const publishedFeedback = site.feedback.filter(({ status, sample }) => status !== "pending" && !sample);
  const sampleFeedback = site.feedback.filter(({ status, sample }) => status !== "pending" && sample);
  const zalo = "https://zalo.me/" + phoneNumber.replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
  const sections = {
    hero: (
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><Globe2 size={16} aria-hidden="true" /> {copy.eyebrow}</p>
            <h1 id="hero-title">{copy.heroTitle} <em>{copy.heroAccent}</em></h1>
            <p className={styles.intro}>{copy.heroDescription}</p>
            <div className={styles.actions}>
              <a className={styles.button} href={phone}>{copy.consult} <ArrowUpRight size={19} aria-hidden="true" /></a>
              {visible.has("services") && <a className={styles.secondary} href="#dich-vu">{copy.servicesLink} <ArrowDown size={16} aria-hidden="true" /></a>}
            </div>
          </div>
          <Banner slides={site.bannerSlides ?? legacyBannerSlides(copy.image, copy.imageAlt)} />
        </div>
      </section>
    ),
    services: (
      <section className={`${styles.section} ${styles.wrap}`} id="dich-vu">
        <h2>{copy.services}</h2>
        <div className={styles.services}>
          <article className={styles.service} data-scroll-reveal>
            <span className={styles.icon}><Globe2 aria-hidden="true" /></span>
            <h3>{copy.passport}</h3>
            <p>{copy.passportDescription}</p>
            <a href="#quy-trinh">{copy.processLink} <ArrowRight size={17} aria-hidden="true" /></a>
          </article>
          <article className={styles.service} data-scroll-reveal>
            <span className={styles.icon}><IdCard aria-hidden="true" /></span>
            <h3>{copy.identity}</h3>
            <p>{copy.identityDescription}</p>
            <a href={phone}>{copy.identityLink} <ArrowRight size={17} aria-hidden="true" /></a>
          </article>
        </div>
      </section>
    ),
    cases: (
      <section className={styles.section} id="ho-so">
        <div className={styles.wrap}>
          <h2>{copy.cases}</h2>
          <p className={styles.caseIntro}>{copy.casesIntro}</p>
          <div className={styles.caseGrid}>
            {passportCases.map(({ title, text, slug }) => (
              <article className={styles.case} key={title} data-scroll-reveal>
                <ClipboardList aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
                {guides.some((guide) => guide.slug === slug) && <Link href={"/blog/" + slug}>{copy.readGuide} <ArrowRight size={15} aria-hidden="true" /></Link>}
              </article>
            ))}
          </div>
          <aside className={styles.express} data-scroll-reveal>
            <Clock3 aria-hidden="true" />
            <div>
              <h3>{copy.expressTitle}</h3>
              <p>{copy.expressText}</p>
            </div>
            <a className={styles.button} href={phone}>{copy.consult} <ArrowUpRight size={19} aria-hidden="true" /></a>
          </aside>
        </div>
      </section>
    ),
    process: (
      <section className={`${styles.section} ${styles.process}`} id="quy-trinh">
        <div className={styles.wrap}>
          <h2>{copy.process}</h2>
          <ol className={styles.steps}>
            {steps.map(({ title, text }, index) => {
              const Icon = stepIcons[index % stepIcons.length];
              return (
              <li key={title} data-scroll-reveal>
                <div className={styles.stepHead}><Icon aria-hidden="true" /><span>{copy.step} {index + 1}</span></div>
                <h3>{title}</h3><p>{text}</p>
              </li>
              );
            })}
          </ol>
        </div>
      </section>
    ),
    faq: (
      <section className={`${styles.section} ${styles.wrap} ${styles.faqGrid}`} id="cau-hoi">
        <h2>{copy.faq}</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details className={styles.faq} key={question} data-scroll-reveal>
              <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    ),
    feedback: (
      <section className={[styles.section, styles.wrap, styles.feedback].join(" ")} aria-labelledby="feedback-title">
        <h2 id="feedback-title">{copy.feedbackTitle}</h2>
        {publishedFeedback.length > 0 && <div className={styles.caseGrid}>
          {publishedFeedback.map(({ name, message, rating, phone, image }, index) => {
            const digits = phone?.replace(/\D/g, "").replace(/^84(?=\d{9}$)/, "0");
            const maskedPhone = digits?.length === 10 ? digits.slice(0, 2) + "xxxxx" + digits.slice(-3) : undefined;
            return (
            <figure className={styles.case} key={index} data-scroll-reveal>
              {rating !== undefined && <p className={styles.reviewStars} aria-label={rating + " trên 5 sao"}>
                <span aria-hidden="true">{"★".repeat(rating) + "☆".repeat(5 - rating)}</span>
              </p>}
              <blockquote>{message}</blockquote>
              {image && <a href={image} aria-label="Xem ảnh đính kèm đánh giá"><Image src={image} alt="Ảnh khách hàng đính kèm" width={320} height={200} unoptimized className={styles.reviewImage} /></a>}
              <figcaption>{name}{maskedPhone && <span className={styles.reviewPhone}>{maskedPhone}</span>}</figcaption>
            </figure>
            );
          })}
        </div>}
        {publishedFeedback.length === 0 && <p>Chưa có đánh giá được duyệt.</p>}
        <FeedbackForm />
        {sampleFeedback.length > 0 && <details className={styles.reviewForm}>
          <summary>Mẫu viết đánh giá</summary>
          <p className={styles.sampleReviewIntro}>Các câu dưới đây là mẫu minh họa để tham khảo khi viết phản hồi.</p>
          <div className={styles.sampleReviewList}>
            {sampleFeedback.map(({ name, message }, index) => (
              <figure className={styles.case} key={index}>
                <blockquote>{message}</blockquote>
                <figcaption className={styles.sampleReviewName}>{name}</figcaption>
              </figure>
            ))}
          </div>
        </details>}
        <div className={styles.feedbackInvite}>
          <p>{copy.feedbackInvitation}</p>
          <a className={styles.button} href={zalo}>{copy.feedbackAction} <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </section>
    ),
    blog: (
      <section className={`${styles.section} ${styles.process}`} aria-labelledby="blog-title">
        <div className={styles.wrap}>
          <h2 id="blog-title">{copy.blog}</h2>
          <div className={styles.caseGrid}>
            {orderGuides(guides).slice(0, 3).map((guide) => (
              <article className={styles.case} key={guide.slug} data-scroll-reveal>
                <h3><Link href={`/blog/${guide.slug}`}>{guide.title}</Link></h3>
                <p>{guide.description}</p>
              </article>
            ))}
          </div>
          <Link className={`${styles.button} mt-6`} href="/blog">{copy.allArticles} <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    ),
  };

  return (
    <div className={styles.site}>
      <ScrollEffects />
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerInner}`}>
          <Link className={styles.brand} href="/">
            <span className={styles.mark}>{copy.mark}</span>
            <span>{copy.brandPrefix}<strong>{copy.brandName}</strong></span>
          </Link>
          <nav className={styles.desktop} aria-label="Điều hướng chính"><Navigation navigation={navigation} /><Link href="/blog">{copy.blogNav}</Link></nav>
          <a className={styles.headerContact} href={phone}><Phone size={16} aria-hidden="true" /> {phoneNumber}</a>
          <details className={styles.mobile}>
            <summary aria-label="Menu điều hướng"><Menu aria-hidden="true" /></summary>
            <nav aria-label="Điều hướng di động"><Navigation navigation={navigation} /><Link href="/blog">{copy.blogNav}</Link><a href="#lien-he">{copy.contactNav}</a></nav>
          </details>
        </div>
      </header>

      {site.announcement.enabled && <aside className={styles.announcement} aria-label="Thông báo">
        <span>{site.announcement.message}</span>
        {site.announcement.label && <a href={site.announcement.href}>{site.announcement.label}</a>}
      </aside>}
      <main>{!visible.has("hero") && <h1 className="sr-only">{copy.footerName}</h1>}{site.homeLayout.filter(({ visible }) => visible).map(({ key }) => <Fragment key={key}>{sections[key]}</Fragment>)}</main>

      <SiteFooter site={site} />
    </div>
  );
}
