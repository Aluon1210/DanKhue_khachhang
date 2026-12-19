import sanitizeHtml from "sanitize-html";

const coDinhDangHtml = /<[!/?a-z]/i;
const maMauHopLe = /^(#[\da-f]{6}|rgb\(\d{1,3}, ?\d{1,3}, ?\d{1,3}\))$/i;
const thuocTinhMoTa = {
  a: ["href", "title", "target", "rel"], img: ["src", "alt", "title"], ol: ["start"],
  td: ["colspan", "rowspan"], th: ["colspan", "rowspan"],
  span: ["style"],
  ...Object.fromEntries(["p", "h1", "h2", "h3", "h4", "h5", "h6"].map((tag) => [tag, ["style"]])),
};
// Chỉ giữ mở tab mới và nofollow; luôn kèm noopener khi mở tab mới.
const lienKetAnToan: sanitizeHtml.Transformer = (tagName, { target, rel, ...attribs }) => {
  const newTab = target === "_blank";
  const relation = [newTab && "noopener", /\bnofollow\b/.test(rel ?? "") && "nofollow"].filter(Boolean).join(" ");
  return { tagName, attribs: { ...attribs, ...(newTab ? { target } : {}), ...(relation ? { rel: relation } : {}) } };
};
const theMoTa = ["p", "br", "strong", "b", "em", "i", "u", "s", "del", "strike", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "img", "figure", "figcaption", "sup", "sub", "span", "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "pre", "code"];
const cauHinhMoTa: sanitizeHtml.IOptions = {
  transformTags: { a: lienKetAnToan },
  allowedTags: theMoTa,
  allowedAttributes: thuocTinhMoTa,
  allowedClasses: { figure: ["anh-nho", "anh-vua", "anh-trai", "anh-phai"] },
  allowedStyles: {
    "*": { "text-align": [/^(left|right|center|justify)$/] },
    span: {
      color: [maMauHopLe],
      "background-color": [maMauHopLe],
      "font-size": [/^(1[2-9]|[23]\d|4[0-8])px$/],
    },
  },
  allowedSchemes: ["https", "http", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https", "http"] },
  allowProtocolRelative: false,
};

// Giữ định dạng của trình soạn sản phẩm, lọc HTML trước khi ghi vào catalogue.
export function cleanDescription(value: string) {
  return coDinhDangHtml.test(value) ? sanitizeHtml(value, cauHinhMoTa) : value;
}

export type MucBaiViet = { id: string; title: string; capCon?: boolean };

export function cleanArticleContent(value: string) {
  const mucLuc: MucBaiViet[] = [];
  if (!coDinhDangHtml.test(value)) return { content: value, mucLuc };

  let soMuc = 0;
  const ganMaTieuDe: sanitizeHtml.Transformer = (tagName, attribs) => ({
    tagName: tagName === "h1" ? "h2" : tagName,
    attribs: { ...attribs, id: `muc-${++soMuc}` },
  });
  const content = sanitizeHtml(value, {
    ...cauHinhMoTa,
    allowedTags: [...theMoTa, "iframe"],
    allowedIframeHostnames: ["www.youtube-nocookie.com", "www.youtube.com"],
    allowedAttributes: { ...thuocTinhMoTa, h2: ["style", "id"], h3: ["style", "id"], iframe: ["src", "title", "loading", "allowfullscreen"] },
    transformTags: { a: lienKetAnToan, h1: ganMaTieuDe, h2: ganMaTieuDe, h3: ganMaTieuDe },
    exclusiveFilter(frame) {
      if (frame.tag === "iframe") return !frame.attribs.src;
      if (frame.tag === "h1" || frame.tag === "h2" || frame.tag === "h3") {
        const title = frame.text.replace(/\s+/g, " ").trim();
        if (title) mucLuc.push({ id: frame.attribs.id, title, capCon: frame.tag === "h3" });
      }
      return false;
    },
  });
  return { content, mucLuc };
}
