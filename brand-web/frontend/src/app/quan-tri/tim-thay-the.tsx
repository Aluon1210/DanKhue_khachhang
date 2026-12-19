"use client";

import { useEffect, useState } from "react";
import { Extension, type Editor } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

type TruyVan = { text: string; matchCase: boolean };
const khoaTim = new PluginKey<TruyVan>("tim-thay-the");

function timTrongBai(doc: Node, { text, matchCase }: TruyVan) {
  const found: { from: number; to: number }[] = [];
  if (!text) return found;
  const fold = (value: string) => matchCase ? value : value.toLocaleLowerCase("vi");
  const query = fold(text);
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return;
    // Mỗi ký tự ứng đúng một vị trí trong tài liệu, kể cả ngắt dòng.
    const content = fold(node.textBetween(0, node.content.size, undefined, "\ufffc"));
    for (let at = content.indexOf(query); at !== -1; at = content.indexOf(query, at + query.length)) {
      found.push({ from: pos + 1 + at, to: pos + 1 + at + query.length });
    }
  });
  return found;
}

// Tô sáng các chỗ khớp trong lúc khung tìm kiếm đang mở.
export const TimTrongBai = Extension.create({
  name: "timTrongBai",
  addProseMirrorPlugins() {
    return [new Plugin<TruyVan>({
      key: khoaTim,
      state: {
        init: () => ({ text: "", matchCase: false }),
        apply: (tr, value) => tr.getMeta(khoaTim) ?? value,
      },
      props: {
        decorations(state) {
          const { from, to } = state.selection;
          return DecorationSet.create(state.doc, timTrongBai(state.doc, khoaTim.getState(state)!)
            .map(match => Decoration.inline(match.from, match.to, { class: match.from === from && match.to === to ? "wp-tim wp-tim-nay" : "wp-tim" })));
        },
      },
    })];
  },
});

export default function TimThayThe({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [text, setText] = useState("");
  const [replacement, setReplacement] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [notice, setNotice] = useState("");
  const query = { text, matchCase };
  const matches = timTrongBai(editor.state.doc, query);
  const { from, to } = editor.state.selection;
  const current = matches.findIndex(match => match.from === from && match.to === to);

  useEffect(() => {
    editor.view.dispatch(editor.state.tr.setMeta(khoaTim, { text, matchCase }));
  }, [editor, text, matchCase]);
  useEffect(() => () => {
    if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(khoaTim, { text: "", matchCase: false }));
  }, [editor]);

  function go(step: 1 | -1) {
    const found = timTrongBai(editor.state.doc, query);
    if (!found.length) return;
    const selection = editor.state.selection;
    const target = step === 1
      ? found.find(match => match.from >= selection.to) ?? found[0]
      : found.findLast(match => match.to <= selection.from) ?? found[found.length - 1];
    editor.commands.setTextSelection(target);
    // Con trỏ đang ở ô tìm kiếm nên trình soạn không tự cuộn; cuộn theo chỗ được tô sáng.
    editor.view.dom.querySelector(".wp-tim-nay")?.scrollIntoView({ block: "center" });
  }
  function replaceOne() {
    if (current !== -1) editor.view.dispatch(editor.state.tr.insertText(replacement, from, to));
    go(1);
  }
  function replaceAll() {
    const tr = editor.state.tr;
    for (const match of [...matches].reverse()) tr.insertText(replacement, match.from, match.to);
    editor.view.dispatch(tr);
    setNotice(`Đã thay ${matches.length} chỗ.`);
  }

  return <div className="wp-insert wp-find" role="search" aria-label="Tìm và thay thế trong bài" onKeyDown={event => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) { event.preventDefault(); go(event.shiftKey ? -1 : 1); }
  }}>
    <label>Tìm<input autoFocus value={text} onChange={event => { setText(event.target.value); setNotice(""); }}/></label>
    <label>Thay bằng<input value={replacement} onChange={event => setReplacement(event.target.value)}/></label>
    <label className="wp-find-case"><input type="checkbox" checked={matchCase} onChange={event => setMatchCase(event.target.checked)}/> Phân biệt hoa thường</label>
    <div>
      <button type="button" disabled={!matches.length} onClick={() => go(-1)}>Trước</button>
      <button type="button" disabled={!matches.length} onClick={() => go(1)}>Tiếp</button>
      <button type="button" disabled={!matches.length} onClick={replaceOne}>Thay</button>
      <button type="button" disabled={!matches.length} onClick={replaceAll}>Thay tất cả</button>
      <button type="button" onClick={onClose}>Đóng</button>
      <span role="status">{notice || (text && (matches.length ? `${current + 1}/${matches.length} chỗ khớp` : "Không tìm thấy"))}</span>
    </div>
  </div>;
}
