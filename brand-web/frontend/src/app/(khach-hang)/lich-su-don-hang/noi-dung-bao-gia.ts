type QuoteItem = {
  name: string;
  sku: string;
  category: string;
  specification: string;
  quantity: string;
};

function readProductQuoteDetails(details: string) {
  const marker = /^Nội dung ghi chú:[ \t]*/m.exec(details);
  if (!marker) return { description: details, note: "" };

  const noteStart = marker.index + marker[0].length;
  const specsStart = details.indexOf("\nQuy cách sản phẩm:", noteStart);
  const noteEnd = specsStart === -1 ? details.length : specsStart;
  const description = [details.slice(0, marker.index).trim(), details.slice(noteEnd).trim()]
    .filter(Boolean).join("\n");
  return { description, note: details.slice(noteStart, noteEnd).trim() };
}

export function readQuoteMessage(message: string) {
  const text = message.replace(/\r\n/g, "\n");
  const title = text.split("\n", 1)[0];

  if (title === "YÊU CẦU BÁO GIÁ SẢN PHẨM") {
    const row = text.match(/^[^\n]+\nTên sản phẩm: ([^\n]+)\nMã SKU: ([^\n]*)(?:\nQuy cách đã chọn: ([^\n]+))?\nSố lượng: ([^\n]+)(?=\n|$)/);
    if (!row) return null;
    const [, name, sku, specification = "", quantity] = row;
    return {
      ...readProductQuoteDetails(text.slice(row[0].length).trim()),
      items: [{ name, sku, specification, quantity, category: "" }],
    };
  }

  const fromCart = title === "YÊU CẦU BÁO GIÁ TỪ GIỎ HÀNG";
  if (!fromCart && title !== "YÊU CẦU BÁO GIÁ TỪ DANH SÁCH NHÓM HÀNG") return null;

  const start = text.indexOf(fromCart ? "\nSẢN PHẨM 1\n" : "\n1. ") + 1;
  if (!start) return null;
  const rowPattern = fromCart
    ? /^SẢN PHẨM \d+\n([^\n]+)(?:\n([^\n]+))?\nSố lượng: ([^\n]+)(?=\n|$)/
    : /^\d+\. ([^\n]+)\nTên hàng \/ mã \/ quy cách: ((?:[^\n]|\n(?!\n\d+\. ))+?)\nSố lượng: ([^\n]+)(?=\n|$)/;
  const nextRow = fromCart ? /^SẢN PHẨM \d+\n/ : /^\d+\. /;
  const items: QuoteItem[] = [];
  let remaining = text.slice(start);

  // Giữ nguyên nội dung tư vấn nếu danh sách cũ không khớp định dạng đã lưu.
  while (nextRow.test(remaining)) {
    const row = remaining.match(rowPattern);
    if (!row) return null;
    const [, name, details = "", quantity] = row;
    const sku = fromCart ? details.match(/(?:^| · )SKU (.+)$/) : null;
    const variant = sku ? details.slice(0, sku.index) : details;
    items.push({
      name: fromCart && variant ? variant : name,
      sku: sku?.[1]?.trim() ?? "",
      category: fromCart && variant ? name : "",
      specification: fromCart ? "" : details,
      quantity,
    });
    remaining = remaining.slice(row[0].length).trimStart();
  }

  const before = text.slice(title.length, start).trimEnd()
    .replace(/(?:Danh sách sản phẩm:|Kính gửi Đan Khuê,\nTôi muốn (?:nhận báo giá cho các sản phẩm|trao đổi báo giá cho các nhu cầu) sau:)$/, "")
    .trim();
  const noteMarker = fromCart ? /^Ghi chú:[ \t]*/.exec(remaining) : null;
  const description = [before, noteMarker ? "" : remaining.trimEnd()].filter(Boolean).join("\n\n");
  return { description, note: noteMarker ? remaining.slice(noteMarker[0].length).trim() : "", items };
}
