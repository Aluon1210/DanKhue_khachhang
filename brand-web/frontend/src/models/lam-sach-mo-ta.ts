import sanitizeHtml from "sanitize-html";

const coDinhDangHtml = /<[!/?a-z]/i;
const thuocTinhMoTa = {
  a: ["href", "title"], img: ["src", "alt", "title"], ol: ["start"],
  td: ["colspan", "rowspan"], th: ["colspan", "rowspan"],
  ...Object.fromEntries(["p", "h1", "h2", "h3", "h4", "h5", "h6"].map((tag) => [tag, ["style"]])),
};
const cauHinhMoTa: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "del", "strike", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "img", "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "pre", "code"],
  allowedAttributes: thuocTinhMoTa,
  allowedStyles: { "*": { "text-align": [/^(left|right|center|justify)$/] } },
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
    allowedAttributes: { ...thuocTinhMoTa, h2: ["style", "id"], h3: ["style", "id"] },
    transformTags: { h1: ganMaTieuDe, h2: ganMaTieuDe, h3: ganMaTieuDe },
    exclusiveFilter(frame) {
      if (frame.tag === "h1" || frame.tag === "h2" || frame.tag === "h3") {
        const title = frame.text.replace(/\s+/g, " ").trim();
        if (title) mucLuc.push({ id: frame.attribs.id, title, capCon: frame.tag === "h3" });
      }
      return false;
    },
  });
  return { content, mucLuc };
}
