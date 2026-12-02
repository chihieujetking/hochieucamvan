"use client";

import { useEffect } from "react";
import styles from "./home.module.css";

export function ScrollEffects() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.animate(
          [{ opacity: 0.45, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 620, easing: "cubic-bezier(.2,.75,.25,1)" },
        );
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.18 });

    document.querySelectorAll("[data-scroll-reveal]").forEach((element) => observer.observe(element));
    const stop = () => observer.disconnect();
    motion.addEventListener("change", stop);
    return () => {
      stop();
      motion.removeEventListener("change", stop);
    };
  }, []);

  return <div className={styles.readingProgress} aria-hidden="true" />;
}
