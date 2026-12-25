"use client";

import { useEffect } from "react";

/**
 * Revela los elementos marcados con data-reveal al entrar en viewport.
 * Sin JavaScript o con prefers-reduced-motion, el contenido queda visible.
 */
export default function RevealController() {
  useEffect(() => {
    const root = document.documentElement;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (elements.length === 0) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const revealAll = () => {
      for (const element of elements) {
        element.dataset.revealed = "true";
      }
    };

    if (reduceMotion.matches || typeof IntersectionObserver === "undefined") {
      revealAll();
      return;
    }

    root.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          target.dataset.revealed = "true";
          observer.unobserve(target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    for (const element of elements) {
      observer.observe(element);
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      observer.disconnect();
      revealAll();
      root.classList.remove("js-reveal");
    };

    reduceMotion.addEventListener("change", handleMotionChange);

    return () => {
      observer.disconnect();
      reduceMotion.removeEventListener("change", handleMotionChange);
      root.classList.remove("js-reveal");
    };
  }, []);

  return null;
}
