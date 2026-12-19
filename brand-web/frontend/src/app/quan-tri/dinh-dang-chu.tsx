"use client";

import type { Editor } from "@tiptap/core";
import { BackgroundColor, Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";

export const dinhDangChu = [TextStyle, Color, BackgroundColor, FontSize, Superscript, Subscript];

// Bộ lọc khi lưu chỉ nhận cỡ từ 12 đến 48 px (lam-sach-mo-ta.ts).
const coChu = [14, 16, 18, 20, 24, 28, 32];
const bangMau = ["#000000", "#000080", "#b42318", "#067647", "#b54708", "#475467", "#ffffff", "#fff3bf", "#d3f9d8", "#dbe4ff", "#ffe3e3"];
const kyTu = ["©", "®", "™", "°", "±", "×", "÷", "≤", "≥", "≈", "Ø", "²", "³", "½", "→", "•", "✓", "…", "–", "₫"];

// Ô chọn màu chỉ nhận mã #rrggbb, còn trình duyệt đọc lại style dưới dạng rgb().
function maMau(value: unknown, fallback: string) {
  const text = String(value ?? "");
  if (/^#[\da-f]{6}$/i.test(text)) return text;
  const rgb = text.match(/^rgb\((\d+), ?(\d+), ?(\d+)\)$/);
  return rgb ? "#" + rgb.slice(1).map(part => Number(part).toString(16).padStart(2, "0")).join("") : fallback;
}

export function NutMauVaCo({ editor }: { editor: Editor }) {
  const { color, backgroundColor, fontSize } = editor.getAttributes("textStyle");
  const size = Number.parseInt(fontSize) || 0;
  const swatch = (label: string, value: string, onPick: (value: string) => void) =>
    <label className="wp-color" title={label}><span aria-hidden="true">{label}</span>
      <input type="color" aria-label={label} list="wp-bang-mau" value={value} onChange={event => onPick(event.target.value)}/>
    </label>;
  return <>
    <select aria-label="Cỡ chữ" value={size || ""} onChange={event => {
      const chain = editor.chain().focus();
      if (event.target.value) chain.setFontSize(event.target.value + "px").run();
      else chain.unsetFontSize().run();
    }}>
      <option value="">Cỡ chữ</option>
      {(size && !coChu.includes(size) ? [...coChu, size] : coChu).map(value => <option key={value} value={value}>{value} px</option>)}
    </select>
    {swatch("Màu chữ", maMau(color, "#000000"), value => editor.chain().setColor(value).run())}
    {swatch("Màu nền", maMau(backgroundColor, "#ffffff"), value => editor.chain().setBackgroundColor(value).run())}
    <datalist id="wp-bang-mau">{bangMau.map(value => <option key={value} value={value}/>)}</datalist>
    {(color || backgroundColor) && <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => editor.chain().focus().unsetColor().unsetBackgroundColor().run()}>Bỏ màu</button>}
  </>;
}

export function NutKyTu({ editor }: { editor: Editor }) {
  return <select aria-label="Chèn ký tự đặc biệt" value="" onChange={event => editor.chain().focus().insertContent({ type: "text", text: event.target.value }).run()}>
    <option value="" disabled>Ký tự Ω</option>
    {kyTu.map(value => <option key={value} value={value}>{value}</option>)}
  </select>;
}

// Dán từ Word hoặc trang khác: chỉ giữ căn lề, không kéo theo màu và cỡ chữ lạ.
export function lamSachKhiDan(html: string) {
  if (html.includes("data-pm-slice")) return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const element of doc.querySelectorAll<HTMLElement>("[style]")) {
    const align = element.style.textAlign;
    element.removeAttribute("style");
    if (align) element.style.textAlign = align;
  }
  return doc.body.innerHTML;
}
