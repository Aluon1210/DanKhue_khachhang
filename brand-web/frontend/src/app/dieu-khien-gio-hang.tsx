// <!-- Lucian UX/UI Prompt #018 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#018 -->
// <!-- Lucian UX/UI Prompt #433 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#433 -->
import { useRef, type InputHTMLAttributes } from "react";
import type { CartItem } from "./gio-hang";

// Giữ đầu vào gốc để bàn phím và trình đọc màn hình nhận biết cả trạng thái chọn một phần.
export function CartCheck({ mixed, ...props }: InputHTMLAttributes<HTMLInputElement> & { mixed?: boolean }) {
  return <>
    <input {...props} type="checkbox" className="u433-in"
      ref={input => { if (input) input.indeterminate = !!mixed; }} />
    <span className="u433-cb" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d={mixed ? "M5 12h14" : "m5.5 12.5 4 4 9-9.5"}/></svg>
    </span>
  </>;
}

const digits = Array.from({length: 10}, (_, digit) => <span key={digit}>{digit}</span>);

// Khi nhập trực tiếp, nhường chỗ cho con trỏ và vùng chọn của ô số.
export function QuantityStepper({ item, disabled, onChange }: {
  item: CartItem;
  disabled: boolean;
  onChange: (item: CartItem, next: number) => void;
}) {
  const step = useRef<HTMLDivElement>(null);
  const q = item.quantity;
  const name = [item.name, item.variantName].filter(Boolean).join(" · ");
  function bump(delta: number) {
    if (q + delta < 1 || q + delta > 999999) {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        step.current?.getAnimations().forEach(animation => animation.cancel());
        step.current?.animate([0,-6,5,-3,2,0].map(x => ({transform: `translateX(${x}px)`})),
          {duration:420, easing:"cubic-bezier(.2,.8,.2,1)"});
      }
      return;
    }
    onChange(item, q + delta);
  }
  return <div ref={step} className="u018-step" role="group" aria-label={`Số lượng ${name}`}
    onKeyDown={event => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      if (["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        bump(["ArrowUp","ArrowRight"].includes(event.key) ? 1 : -1);
      }
    }}>
    <button type="button" className="u018-b" aria-label={`Giảm số lượng ${name}`}
      disabled={disabled} aria-disabled={q <= 1} onClick={() => bump(-1)}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10"/></svg>
    </button>
    <span className="u018-num">
      <input aria-label={`Số lượng ${name}`} type="number" inputMode="numeric" min="1" max="999999"
        value={q} disabled={disabled} onFocus={event => event.target.select()}
        onChange={event => {
          const next = event.target.valueAsNumber;
          if (Number.isSafeInteger(next)) onChange(item, next);
        }} />
      {String(q).split("").map((digit, index, all) =>
        <span className="u018-col" aria-hidden="true" key={all.length - index}
          style={{transform: `translateY(-${Number(digit) * 34}px)`}}>{digits}</span>
      )}
    </span>
    <button type="button" className="u018-b pl" aria-label={`Tăng số lượng ${name}`}
      disabled={disabled} aria-disabled={q >= 999999} onClick={() => bump(1)}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 5v10M5 10h10"/></svg>
    </button>
  </div>;
}
