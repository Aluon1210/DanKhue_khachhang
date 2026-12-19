import { Node } from "@tiptap/core";

export const coAnh = {
  "": "Rộng hết cột",
  "anh-vua": "Cỡ vừa, giữa",
  "anh-nho": "Cỡ nhỏ, giữa",
  "anh-trai": "Bên trái, chữ bao quanh",
  "anh-phai": "Bên phải, chữ bao quanh",
};

// Ảnh có chú thích; phần chữ bên trong chính là chú thích ảnh.
export const AnhChuThich = Node.create({
  name: "figure",
  group: "block",
  content: "inline*",
  isolating: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: "", parseHTML: element => element.querySelector("img")?.getAttribute("src") ?? "", rendered: false },
      alt: { default: "", parseHTML: element => element.querySelector("img")?.getAttribute("alt") ?? "", rendered: false },
      class: { default: null },
    };
  },
  parseHTML() {
    return [{
      tag: "figure",
      getAttrs: element => element.querySelector("img[src]") ? null : false,
      contentElement: element => (element as HTMLElement).querySelector("figcaption") ?? document.createElement("figcaption"),
    }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return ["figure", HTMLAttributes, ["img", { src: node.attrs.src, alt: node.attrs.alt }], ["figcaption", 0]];
  },
  addKeyboardShortcuts() {
    return {
      // Enter trong chú thích chuyển xuống đoạn văn mới thay vì tách đôi ảnh.
      Enter: ({ editor }) => {
        const { $from } = editor.state.selection;
        if ($from.parent.type.name !== this.name) return false;
        const after = $from.after();
        return editor.chain().insertContentAt(after, { type: "paragraph" }).setTextSelection(after + 1).run();
      },
    };
  },
});

export function maYouTube(value: string) {
  const url = URL.parse(value.trim());
  if (!url) return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const id = host === "youtu.be" ? url.pathname.slice(1)
    : host === "youtube.com" || host === "youtube-nocookie.com"
      ? url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
      : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const VideoYouTube = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: "" }, title: { default: "Video YouTube" } };
  },
  parseHTML() {
    return [{ tag: "iframe[src]", getAttrs: element => maYouTube(element.getAttribute("src") ?? "") ? null : false }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["iframe", { ...HTMLAttributes, loading: "lazy", allowfullscreen: "true" }];
  },
});
