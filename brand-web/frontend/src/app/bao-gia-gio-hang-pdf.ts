import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, ContentTable, CustomTableLayout, TDocumentDefinitions } from "pdfmake/interfaces";
import type { CartItem } from "./gio-hang";

type QuoteContact = {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
};

const brand = {
  name: "Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê",
  phone: "0989 062 212",
  email: "baoholaodongdankhue@gmail.com",
  navy: "#030382",
  white: "#ffffff",
};

const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const vnd = (value: number) => `${money.format(value)} ₫`;

const tableLayout: CustomTableLayout = {
  hLineWidth: (index) => index === 0 ? 0 : 0.6,
  hLineColor: () => "#c9c9e8",
  vLineWidth: () => 0,
  paddingLeft: () => 8,
  paddingRight: () => 8,
  paddingTop: () => 7,
  paddingBottom: () => 7,
};

function contactTable(contact: QuoteContact): Content {
  const rows = [
    ["Doanh nghiệp / đơn vị", contact.companyName],
    ["Người liên hệ", contact.contactName],
    ["Số điện thoại", contact.phone],
    ["Email", contact.email],
    ["Nơi nhận dự kiến", contact.address],
  ].filter((row): row is [string, string] => Boolean(row[1].trim()));

  if (!rows.length) {
    return { text: "Chưa cung cấp thông tin liên hệ.", color: brand.navy };
  }

  return {
    layout: tableLayout,
    table: {
      widths: [125, "*"],
      body: rows.map(([label, value]) => [
        { text: label, bold: true, color: brand.navy },
        { text: value },
      ]),
    },
  };
}

function isPriced(item: CartItem) {
  return Number.isSafeInteger(item.unitPrice) && (item.unitPrice ?? 0) > 0;
}

export async function downloadCartQuotePdf(items: CartItem[], contact: QuoteContact) {
  if (!items.length) throw new Error("Chọn ít nhất một sản phẩm để xuất PDF.");
  if (items.some((item) => !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999999)) {
    throw new Error("Danh sách có số lượng không hợp lệ. Hãy kiểm tra lại giỏ hàng.");
  }

  pdfMake.addVirtualFileSystem(pdfFonts);
  const lineTotals = items.map((item) => {
    if (!isPriced(item)) return null;
    const total = (item.unitPrice ?? 0) * item.quantity;
    return Number.isSafeInteger(total) ? total : null;
  });
  const knownTotal = lineTotals.every((total): total is number => total !== null)
    ? lineTotals.reduce<number>((total, lineTotal) => total + lineTotal, 0)
    : null;
  const safeKnownTotal = knownTotal !== null && Number.isSafeInteger(knownTotal) ? knownTotal : null;
  const date = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const products: ContentTable = {
    layout: tableLayout,
    table: {
      headerRows: 1,
      keepWithHeaderRows: 1,
      widths: [28, "*", 46, 48, 82, 88],
      body: [
        [
          { text: "STT", bold: true, color: brand.white, fillColor: brand.navy, alignment: "center" },
          { text: "Sản phẩm", bold: true, color: brand.white, fillColor: brand.navy },
          { text: "SL", bold: true, color: brand.white, fillColor: brand.navy, alignment: "right" },
          { text: "Đơn vị", bold: true, color: brand.white, fillColor: brand.navy },
          { text: "Đơn giá", bold: true, color: brand.white, fillColor: brand.navy, alignment: "right" },
          { text: "Thành tiền", bold: true, color: brand.white, fillColor: brand.navy, alignment: "right" },
        ],
        ...items.map((item, index) => {
          const unitPrice = isPriced(item) ? item.unitPrice ?? 0 : null;
          const lineTotal = lineTotals[index];
          return [
            { text: String(index + 1), alignment: "center" as const, bold: true, color: brand.navy },
            {
              stack: [
                { text: item.name, bold: true },
                ...(item.variantName ? [{ text: item.variantName, fontSize: 9, margin: [0, 2, 0, 0] as [number, number, number, number] }] : []),
                ...(item.sku ? [{ text: `SKU: ${item.sku}`, fontSize: 9, color: brand.navy }] : []),
              ],
            },
            { text: money.format(item.quantity), alignment: "right" as const },
            { text: item.unit || "đơn vị" },
            { text: unitPrice === null ? "Chờ xác nhận" : vnd(unitPrice), alignment: "right" as const },
            { text: lineTotal === null ? "Chờ xác nhận" : vnd(lineTotal), alignment: "right" as const, bold: true },
          ];
        }),
      ],
    },
  };
  const content: Content[] = [
    {
      table: {
        widths: ["*", "auto"],
        body: [[
          { text: "ĐAN KHUÊ\nCông ty Cổ phần Bảo hộ và Thiết bị Đan Khuê", bold: true, color: brand.white, fillColor: brand.navy, margin: [12, 10, 12, 10] },
          { text: `${brand.phone}\n${brand.email}`, color: brand.white, fillColor: brand.navy, alignment: "right", margin: [12, 10, 12, 10] },
        ]],
      },
    },
    {
      margin: [0, 22, 0, 0],
      columns: [
        { width: "*", text: "Danh sách yêu cầu báo giá", fontSize: 21, bold: true, color: brand.navy },
        { width: "auto", text: `Ngày lập\n${date}`, alignment: "right", fontSize: 9 },
      ],
    },
    {
      text: "Tài liệu tổng hợp các sản phẩm đã chọn. Đơn giá và khả năng cung ứng sẽ được Đan Khuê xác nhận.",
      fontSize: 9,
      color: brand.navy,
      margin: [0, 7, 0, 0],
    },
    { text: "Thông tin liên hệ", fontSize: 12, bold: true, margin: [0, 18, 0, 7] },
    contactTable(contact),
    { text: "Danh sách sản phẩm", fontSize: 12, bold: true, margin: [0, 18, 0, 7] },
    products,
    {
      columns: [
        { width: "*", text: "Tổng tạm tính các sản phẩm đã có giá", bold: true },
        { width: "auto", text: safeKnownTotal === null ? "Chờ báo giá" : vnd(safeKnownTotal), bold: true, alignment: "right" },
      ],
      margin: [0, 12, 0, 0],
    },
    ...(contact.note.trim()
      ? [{ text: "Ghi chú", fontSize: 12, bold: true, margin: [0, 18, 0, 7] } as Content, { text: contact.note } as Content]
      : []),
    {
      text: "Tệp PDF này là bản tổng hợp để tham khảo, chưa phải báo giá hoặc xác nhận đơn hàng.",
      fontSize: 9,
      color: brand.navy,
      margin: [0, 18, 0, 0],
    },
  ];
  const document: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [36, 34, 36, 44],
    info: { title: "Danh sách yêu cầu báo giá", author: brand.name },
    defaultStyle: { font: "Roboto", fontSize: 9.5, color: brand.navy },
    footer: (page, total) => ({
      text: `Đan Khuê · Trang ${page} / ${total}`,
      alignment: "center",
      fontSize: 8,
      color: brand.navy,
      margin: [0, 12, 0, 0],
    }),
    content,
  };

  await pdfMake.createPdf(document).download(`danh-sach-yeu-cau-bao-gia-${new Date().toISOString().slice(0, 10)}.pdf`);
}
