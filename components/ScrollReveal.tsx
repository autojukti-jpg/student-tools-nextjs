"use client";

import { useEffect } from "react";

/**
 * Site-wide scroll reveal (light, CSS + IntersectionObserver, no dependency).
 * Adds `js-reveal` to <html> on mount — the hidden initial state in
 * globals.css only applies when that class exists, so content is never
 * hidden if JS fails. Observes `main section`, `main .glass` and
 * `main [data-reveal]`; a MutationObserver picks up client-rendered
 * content (search results, exam questions, tab switches).
 * Respects prefers-reduced-motion (does nothing).
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-reveal");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    const observeAll = () => {
      document
        .querySelectorAll("main section, main .glass, main [data-reveal]")
        .forEach((el) => {
          if (!el.classList.contains("is-visible")) io.observe(el);
        });
    };

    observeAll();
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
