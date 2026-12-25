// Lucian UX/UI Prompt #339 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#339
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";

type GiaiPhap = { slug: string; title: string; description: string; image: string; href: string };
type Drag = { id: number; start: number; scroll: number; active: boolean; samples: Array<[number, number]> };

export default function DaiGiaiPhap({ items }: { items: GiaiPhap[] }) {
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const drag = useRef<Drag | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false, progress: 0, portion: 1 });

  function syncEdges() {
    const node = track.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    setEdges({
      start: node.scrollLeft < 2,
      end: node.scrollLeft >= max - 2,
      progress: max > 0 ? Math.min(1, node.scrollLeft / max) : 0,
      portion: node.scrollWidth ? node.clientWidth / node.scrollWidth : 1,
    });
  }

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const observer = new ResizeObserver(syncEdges);
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  function stepSize(node: HTMLDivElement) {
    const first = node.children[0] as HTMLElement | undefined;
    const second = node.children[1] as HTMLElement | undefined;
    return first && second ? second.offsetLeft - first.offsetLeft : node.clientWidth;
  }

  function glide(node: HTMLDivElement, destination: number) {
    const to = Math.max(0, Math.min(node.scrollWidth - node.clientWidth, destination));
    const from = node.scrollLeft;
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(to - from) < 1) {
      node.scrollLeft = to;
      delete node.dataset.sliding;
      return;
    }

    node.dataset.sliding = "true";
    const start = performance.now();
    const duration = Math.min(650, 260 + Math.abs(to - from) * 0.9);
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      node.scrollLeft = from + (to - from) * (1 - (1 - progress) ** 3);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
      else delete node.dataset.sliding;
    }
    frame.current = requestAnimationFrame(tick);
  }

  function move(direction: -1 | 1) {
    const node = track.current;
    if (!node) return;
    const step = stepSize(node);
    glide(node, (Math.round(node.scrollLeft / step) + direction) * step);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || event.button !== 0 || !event.isPrimary) return;
    cancelAnimationFrame(frame.current);
    delete event.currentTarget.dataset.sliding;
    drag.current = { id: event.pointerId, start: event.clientX, scroll: event.currentTarget.scrollLeft, active: false, samples: [[performance.now(), event.clientX]] };
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    const distance = held.start - event.clientX;
    if (!held.active && Math.abs(distance) < 6) return;
    const node = event.currentTarget;
    if (!held.active) {
      held.active = true;
      node.dataset.sliding = "true";
      node.setPointerCapture(event.pointerId);
    }
    node.scrollLeft = held.scroll + distance;
    held.samples.push([performance.now(), event.clientX]);
    if (held.samples.length > 6) held.samples.shift();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    drag.current = null;
    if (!held.active) return;
    const node = event.currentTarget;
    const [start, x] = held.samples[0];
    const seconds = (performance.now() - start) / 1000;
    const velocity = event.type === "pointerup" && seconds > 0.01 ? (x - event.clientX) / seconds : 0;
    const step = stepSize(node);
    const target = node.scrollLeft + Math.max(-1800, Math.min(1800, velocity)) * 0.28;
    glide(node, Math.round(target / step) * step);
  }

  return (
    <div className="ux u339">
      <div className="u339-hd">
        <div><p className="home-section-label home-wide-only">Nhóm hàng chủ lực</p><h2 id="home-solutions-title" className="home-heading-title"><BieuTuong name="layers" /><span className="home-wide-only">Cung ứng đầy đủ cho hoạt động doanh nghiệp</span><span className="home-mobile-only">Ngành hàng chủ lực</span></h2></div>
        <div className="u339-actions">
          <button type="button" aria-label="Xem nhóm hàng trước" aria-controls="home-solutions-track" disabled={edges.start} onClick={() => move(-1)}><BieuTuong name="left" /></button>
          <button type="button" aria-label="Xem nhóm hàng tiếp theo" aria-controls="home-solutions-track" disabled={edges.end} onClick={() => move(1)}><BieuTuong name="right" /></button>
        </div>
      </div>
      <div
        className="u339-tr" id="home-solutions-track" ref={track} tabIndex={0} role="group" aria-label="Các nhóm hàng cung ứng"
        onScroll={syncEdges} onPointerDown={startDrag} onPointerMove={updateDrag} onPointerUp={endDrag} onPointerCancel={endDrag}
        onPointerLeave={() => { if (!drag.current?.active) drag.current = null; }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {items.map((item) => (
          <article className="u339-cd" key={item.slug}>
            <div className="u339-th">
              <Image src={item.image} alt="" fill draggable={false} sizes="(max-width: 575px) 92vw, (max-width: 850px) 46vw, 31vw" />
            </div>
            <div className="u339-mt">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <Link href={item.href} className="home-action home-action-outline" aria-label={`Xem danh mục ${item.title}`}>Xem danh mục <BieuTuong name="arrow" /></Link>
            </div>
          </article>
        ))}
      </div>
      <div className="u339-pg" aria-hidden="true">
        <i style={{ width: `${edges.portion * 100}%`, marginLeft: `${edges.progress * (1 - edges.portion) * 100}%` }} />
      </div>
    </div>
  );
}
