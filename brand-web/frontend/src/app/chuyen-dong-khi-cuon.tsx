"use client";

import { useEffect, useRef, type ReactNode } from "react";

const targets = [
  ".home-category", ".home-benefits li", ".u339-hd", ".u339-cd",
  ".home-products-heading", ".u039-list:not(.is-changing) > .u039-row",
  ".home-partner", ".home-section-heading", ".home-process-step",
  ".home-section > .home-mobile-details", ".dk-solution-strip",
  ".dk-needs-table tbody tr", "#nhu-cau .home-mobile-details", ".dk-visit-grid",
  ".dk-faq-image", ".dk-faq-item", ".dk-consult-inner",
  ".quote-product-item", ".tim-hang-muc",
  ".category-archive li", ".bv-feature", ".bv-card", ".bv-related-link",
].join(", ");

export default function ChuyenDongKhiCuon({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window) || !Element.prototype.animate) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pending = new WeakSet<Element>();
    const seen = new WeakSet<Element>();
    const active = new Set<Animation>();
    const observer = new IntersectionObserver((entries) => {
      let previousParent: Element | null = null;
      let delay = 0;
      for (const entry of entries) {
        const item = entry.target;
        if (!entry.isIntersecting) {
          pending.add(item);
          continue;
        }
        observer.unobserve(item);
        // Keep the initial viewport and keyboard navigation immediately readable.
        seen.add(item);
        if (!pending.delete(item) || motion.matches || item.matches(":focus-within")) continue;

        delay = item.parentElement === previousParent ? Math.min(delay + 55, 165) : 0;
        previousParent = item.parentElement;
        const animation = item.animate(
          [{ opacity: 0.2, translate: "0 18px" }, { opacity: 1, translate: "0 0" }],
          { duration: 780, delay, easing: "cubic-bezier(.22, .75, .25, 1)", fill: "backwards" },
        );
        active.add(animation);
        animation.onfinish = animation.oncancel = () => active.delete(animation);
      }
    });

    // The layout persists across navigation and filters can replace individual cards.
    function watch(item: Element) {
      if (seen.has(item)) return;
      pending.delete(item);
      observer.observe(item);
    }
    function forEachTarget(node: Node, visit: (item: Element) => void) {
      if (!(node instanceof Element)) return;
      if (node.matches(targets)) visit(node);
      node.querySelectorAll(targets).forEach(visit);
    }
    const updates = new MutationObserver((changes) => {
      for (const change of changes) {
        change.removedNodes.forEach((node) => forEachTarget(node, (item) => observer.unobserve(item)));
        change.addedNodes.forEach((node) => forEachTarget(node, watch));
      }
    });
    function stop() {
      updates.disconnect();
      observer.disconnect();
      active.forEach((animation) => animation.cancel());
      active.clear();
    }
    const syncMotion = () => {
      if (motion.matches) return stop();
      forEachTarget(root, watch);
      updates.observe(root, { childList: true, subtree: true });
    };
    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, []);

  return <div ref={ref} className="dk-site-content">{children}</div>;
}
