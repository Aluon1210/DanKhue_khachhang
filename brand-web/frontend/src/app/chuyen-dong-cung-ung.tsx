"use client";

import { useEffect } from "react";

// Keep content visible without JavaScript; animate each section only once as it enters view.
export default function ChuyenDongCungUng() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations: Animation[] = [];
    const reveal = (element: HTMLElement | null, delay = 0, duration = 850) => {
      if (!element) return;
      animations.push(element.animate(
        [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" }
      ));
    };
    const show = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      animations.push(element.animate(frames, options));
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const section = entry.target;
        if (section.matches(".dk-value .dk-section-heading")) {
          reveal(section as HTMLElement, 0, 1100);
        } else if (section.matches(".dk-value-card")) {
            const card = section as HTMLElement;
            const cards = Array.from(document.querySelectorAll(".dk-value-card"));
            const index = cards.indexOf(card);
            const delay = index * 170;
            show(card, [
              { opacity: 0, transform: `translateY(40px) rotate(${index % 2 ? 2 : -2}deg) scale(.94)`, clipPath: "inset(0 0 16% 0 round 12px)" },
              { opacity: 1, transform: "translateY(0) rotate(0) scale(1)", clipPath: "inset(0 0 0 0 round 12px)" },
            ], { duration: 1050, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });

            const strokes = card.querySelectorAll<SVGGeometryElement>(".dk-icon path, .dk-icon circle, .dk-icon rect, .dk-icon line, .dk-icon polyline, .dk-icon polygon");
            strokes.forEach((stroke, strokeIndex) => {
              const length = stroke.getTotalLength();
              stroke.style.strokeDasharray = `${length}`;
              show(stroke, [
                { strokeDashoffset: length },
                { strokeDashoffset: 0 },
              ], { duration: 750, delay: delay + 200 + strokeIndex * 35, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
            });
        } else if (section.matches(".dk-process")) {
          reveal(section.querySelector<HTMLElement>(".dk-process-intro"));
          const track = section.querySelector<HTMLElement>(".dk-process-track");
          if (track) show(track, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
            duration: 1050,
            delay: 140,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both",
          });
          section.querySelectorAll<HTMLElement>(".dk-process-step").forEach((step, index) => {
            const delay = 190 + index * 150;
            show(step, [
              { opacity: 0, transform: "translateY(24px) scale(.96)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ], { duration: 600, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
            const number = step.querySelector<HTMLElement>(".dk-process-number");
            if (number) show(number, [
              { opacity: 0, transform: "translateY(12px) scale(.7)", color: "var(--brand-primary)" },
              { opacity: 1, transform: "translateY(0) scale(1)", color: "var(--brand-primary)" },
            ], { duration: 450, delay: delay + 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
          });
        } else if (section.matches(".dk-solutions .dk-section-heading")) {
          reveal(section as HTMLElement, 0, 1100);
        } else if (section.matches(".dk-solution-panel")) {
          const panels = Array.from(document.querySelectorAll(".dk-solution-panel"));
          const index = panels.indexOf(section);
          show(section, [
            { opacity: 0, transform: "translateY(32px)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: 1050, delay: index * 170, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" });
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    document.querySelectorAll(".dk-value .dk-section-heading, .dk-value-card, .dk-process, .dk-solutions .dk-section-heading, .dk-solution-panel").forEach((section) => observer.observe(section));
    return () => { observer.disconnect(); animations.forEach((animation) => animation.cancel()); };
  }, []);
  return null;
}
