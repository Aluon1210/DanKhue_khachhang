/* Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 */
import { useLayoutEffect, useRef } from "react";
import "./lucian-tokens.css";

export default function PostStatusFilter({ options, value, onChange }: {
  options: string[][];
  value: string;
  onChange: (value: string) => void;
}) {
  const group = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const control = group.current;
    const selected = control?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!control || !selected) return;

    function alignPill() {
      if (!control || !selected) return;
      control.style.setProperty("--x", `${selected.offsetLeft}px`);
      control.style.setProperty("--y", `${selected.offsetTop}px`);
      control.style.setProperty("--w", `${selected.offsetWidth}px`);
    }

    alignPill();
    const observer = new ResizeObserver(alignPill);
    observer.observe(control);
    for (const button of control.querySelectorAll("button")) observer.observe(button);
    return () => observer.disconnect();
  }, [value]);

  return <div className="ux u039">
    <div className="u039-tabs" ref={group} role="group" aria-label="Lọc bài viết theo trạng thái">
      <span className="u039-pill" aria-hidden="true"/>
      {options.map(([status, label], index) => <button
        key={status}
        className="u039-tab"
        type="button"
        aria-pressed={value === status}
        onClick={() => onChange(status)}
        onKeyDown={event => {
          const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (!step) return;
          event.preventDefault();
          const next = (index + step + options.length) % options.length;
          event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
          onChange(options[next][0]);
        }}
      >{label}</button>)}
    </div>
  </div>;
}
