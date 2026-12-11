"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import styles from "./home.module.css";

import type { BannerSlide } from "@/lib/banner-slides";

export function Banner({ slides }: { slides: BannerSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const currentIndex = active % slides.length;

  useEffect(() => {
    if (slides.length < 2 || paused || hovered) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setTimeout(() => {
      if (!motion.matches) setActive((current) => (current + 1) % slides.length);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [active, paused, hovered, slides.length]);

  const move = (direction: number) => setActive((current) => (current + direction + slides.length) % slides.length);

  return (
    <figure className={styles.heroMedia} aria-label="Bộ ảnh Hộ chiếu Cẩm Vân">
      <div className={styles.bannerStage} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        {slides.map((slide, index) => (
          <div
            className={[slide.poster ? styles.posterFrame : styles.bannerFrame, styles.carouselSlide].join(" ")}
            data-active={index === currentIndex}
            aria-hidden={index !== currentIndex}
            key={slide.src}
          >
            <Image src={slide.src} alt={slide.alt} fill sizes="(max-width: 760px) 92vw, 53vw" loading={index === 0 ? undefined : "eager"} preload={index === 0} unoptimized={slide.src.startsWith("/blog/media/")} />
          </div>
        ))}
      </div>
      {slides.length > 1 && <figcaption className={styles.bannerBar}>
        <div className={styles.bannerControls}>
          <button type="button" aria-label="Ảnh trước" onClick={() => move(-1)}><ChevronLeft size={19} /></button>
          <div className={styles.bannerDots} aria-label="Chọn ảnh">
            {slides.map((slide, index) => (
              <button key={slide.src} type="button" aria-label={"Ảnh " + (index + 1)} aria-current={index === currentIndex ? "true" : undefined} onClick={() => setActive(index)} />
            ))}
          </div>
          <button type="button" aria-label="Ảnh sau" onClick={() => move(1)}><ChevronRight size={19} /></button>
          <button className={styles.autoplayControl} type="button" aria-label={paused ? "Tiếp tục chuyển ảnh tự động" : "Tạm dừng chuyển ảnh tự động"} onClick={() => setPaused((current) => !current)}>
            {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </button>
        </div>
      </figcaption>}
    </figure>
  );
}
