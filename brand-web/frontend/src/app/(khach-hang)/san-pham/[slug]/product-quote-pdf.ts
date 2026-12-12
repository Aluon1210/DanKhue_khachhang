import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, ContentTable, CustomTableLayout, TDocumentDefinitions } from "pdfmake/interfaces";
import type { BacBaoGia, GiaTinhBaoGia } from "@/models/bao-gia";

type QuotePdf = {
  slug: string;
  productName: string;
  sku: string;
  variantName?: string;
  quantity: number;
  unit: string;
  price: GiaTinhBaoGia | null;
  discount: string;
  activeTier?: BacBaoGia;
  contact: [string, string][];
  notes: string;
  specs: string;
};

const brand = {
  name: "Công ty Cổ phần Bảo hộ và Thiết bị Đan Khuê",
  phone: "0989 062 212",
  email: "baoholaodongdankhue@gmail.com",
  navy: "#030282",
  muted: "#526774",
  line: "#cfdbe3",
  surface: "#eef3f6",
  white: "#ffffff",
  onNavy: "#d5e4e9",
  copper: "#d6ae78",
};

const money = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const vnd = (value: number) => `${money.format(value)} ₫`;

const band: CustomTableLayout = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: () => 14,
  paddingRight: () => 14,
  paddingTop: () => 12,
  paddingBottom: () => 12,
};

const rules: CustomTableLayout = {
  hLineWidth: (index) => index === 0 ? 0 : 0.6,
  hLineColor: () => brand.line,
  vLineWidth: () => 0,
  paddingLeft: () => 9,
  paddingRight: () => 9,
  paddingTop: () => 7,
  paddingBottom: () => 7,
};

function fieldRows(rows: [string, string][]): ContentTable {
  return {
    layout: rules,
    table: {
      widths: [122, "*"],
      body: rows.map(([label, value]) => [{ text: label, style: "fieldLabel" }, { text: value }]),
    },
  };
}

function specificationRows(specs: string): [string, string][] {
  return specs.split(/\r?\n/).flatMap((raw): [string, string][] => {
    const line = raw.trim();
    if (!line) return [];
    const separator = line.indexOf(":");
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    return separator > 0 && key && value ? [[key, value]] : [["Thông tin", line]];
  });
}

function orderTable(quote: QuotePdf): ContentTable {
  return {
    layout: rules,
    table: {
      headerRows: 1,
      keepWithHeaderRows: 1,
      widths: ["*", 48, 44, 84, 94],
      body: [
        [
          { text: "Hàng hóa", style: "tableHeader", fillColor: brand.navy },
          { text: "Số lượng", style: "tableHeader", fillColor: brand.navy, alignment: "right" },
          { text: "Đơn vị", style: "tableHeader", fillColor: brand.navy },
          { text: "Đơn giá", style: "tableHeader", fillColor: brand.navy, alignment: "right" },
          { text: "Thành tiền", style: "tableHeader", fillColor: brand.navy, alignment: "right" },
        ],
        [
          {
            stack: [
              { text: quote.productName, bold: true },
              { text: `SKU ${quote.sku}`, style: "caption", margin: [0, 2, 0, 0] },
              ...(quote.variantName ? [{ text: quote.variantName, style: "caption" }] : []),
            ],
          },
          { text: money.format(quote.quantity), alignment: "right" },
          { text: quote.unit },
          { text: quote.price ? vnd(quote.price.unitPrice) : "Chờ xác nhận", alignment: "right" },
          { text: quote.price ? vnd(quote.price.lineTotal) : "Chờ xác nhận", alignment: "right", bold: true },
        ],
      ],
    },
  };
}

function pricingSummary({ price, activeTier, discount, unit }: QuotePdf): ContentTable {
  const tierNote = activeTier
    ? `Bậc áp dụng ${money.format(activeTier.quantity_from)}–${money.format(activeTier.quantity_to)} ${unit} · ${discount}`
    : "Chiết khấu theo số lượng chưa áp dụng.";
  return {
    margin: [0, 10, 0, 0],
    layout: band,
    table: {
      widths: ["*", 144],
      body: [[
        {
          fillColor: brand.surface,
          stack: price
            ? [
              { text: `Đơn giá gốc ${vnd(price.basePrice)} / ${unit}`, bold: true },
              { text: tierNote, style: "caption", margin: [0, 3, 0, 0] },
            ]
            : [
              { text: "Đơn giá và chiết khấu", bold: true },
              { text: "Đan Khuê xác nhận sau khi đối chiếu quy cách và số lượng.", style: "caption", margin: [0, 3, 0, 0] },
            ],
        },
        {
          fillColor: brand.surface,
          alignment: "right",
          stack: [
            { text: price ? "Tổng tạm tính" : "Trạng thái báo giá", style: "caption" },
            { text: price ? vnd(price.lineTotal) : "Chờ xác nhận", fontSize: 15, bold: true, margin: [0, 3, 0, 0] },
          ],
        },
      ]],
    },
  };
}

export async function downloadProductQuote(quote: QuotePdf) {
  pdfMake.addVirtualFileSystem(pdfFonts);
  const title = quote.price ? "Bảng báo giá tham khảo" : "Phiếu yêu cầu báo giá";
  const specs = specificationRows(quote.specs);
  const date = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const conditions: Content[] = quote.price ? [
    { text: "Đơn giá được tính theo số lượng và quy cách ghi trong tài liệu tại ngày lập." },
    { text: "Thuế, chi phí giao hàng, tiến độ và khả năng cung ứng sẽ được xác nhận trước khi chốt đơn.", margin: [0, 5, 0, 0] },
  ] : [
    { text: "Gửi phiếu này qua thông tin liên hệ ở đầu trang hoặc dùng nút Gửi yêu cầu báo giá sỉ trong biểu mẫu trên trang sản phẩm." },
    { text: "Để Đan Khuê lập báo giá, vui lòng bổ sung quy cách cần đặt, số lượng theo từng loại, địa điểm và thời gian giao dự kiến.", margin: [0, 5, 0, 0] },
  ];

  const document: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [40, 36, 40, 48],
    info: { title, author: brand.name, subject: quote.productName },
    defaultStyle: { font: "Roboto", fontSize: 10.5, lineHeight: 1.24, color: brand.navy },
    styles: {
      title: { fontSize: 24, bold: true },
      section: { fontSize: 12, bold: true, margin: [0, 17, 0, 7] },
      tableHeader: { fontSize: 9.5, bold: true, color: brand.white },
      fieldLabel: { bold: true, color: brand.muted },
      caption: { color: brand.muted, fontSize: 9.5 },
    },
    content: [
      {
        layout: band,
        table: {
          widths: ["*", 170],
          body: [[
            {
              fillColor: brand.navy,
              stack: [
                { text: "ĐAN KHUÊ", fontSize: 21, bold: true, color: brand.white },
                { text: brand.name, fontSize: 9.5, color: brand.onNavy, margin: [0, 3, 0, 0] },
              ],
            },
            {
              fillColor: brand.navy,
              alignment: "right",
              stack: [
                { text: "Liên hệ báo giá", fontSize: 9.5, color: brand.copper, bold: true },
                { text: brand.phone, link: "tel:0989062212", color: brand.white, margin: [0, 3, 0, 0] },
                { text: brand.email, link: `mailto:${brand.email}`, fontSize: 9, color: brand.onNavy },
              ],
            },
          ]],
        },
      },
      {
        margin: [0, 23, 0, 0],
        columnGap: 12,
        columns: [
          { width: "*", text: title, style: "title" },
          {
            width: 86,
            alignment: "right",
            stack: [
              { text: "Ngày lập", style: "caption" },
              { text: date, bold: true },
            ],
          },
        ],
      },
      {
        text: quote.price
          ? "Dự toán theo đơn giá và chiết khấu công bố cho số lượng đã chọn."
          : "Phiếu ghi nhận nhu cầu mua hàng. Yêu cầu chưa được gửi khi tải tệp này.",
        margin: [0, 6, 0, 0],
        style: "caption",
      },
      { text: "Thông tin người yêu cầu", style: "section" },
      quote.contact.length
        ? fieldRows(quote.contact)
        : { text: "Chưa điền thông tin liên hệ. Bổ sung họ tên, số điện thoại và email khi gửi yêu cầu.", style: "caption" },
      { text: "Danh mục hàng hóa", style: "section" },
      orderTable(quote),
      pricingSummary(quote),
      ...(specs.length ? [{ text: "Quy cách sản phẩm", style: "section" }, fieldRows(specs)] : []),
      ...(quote.notes ? [{ text: "Ghi chú của khách hàng", style: "section" }, { text: quote.notes }] : []),
      {
        unbreakable: true,
        stack: [
          { text: quote.price ? "Điều kiện báo giá" : "Cách gửi yêu cầu", style: "section" },
          ...conditions,
        ],
      },
    ],
    footer: (page: number, total: number) => ({
      margin: [40, 12, 40, 0],
      layout: {
        ...band,
        hLineWidth: (index) => index === 0 ? 0.6 : 0,
        hLineColor: () => brand.line,
        paddingLeft: () => 0,
        paddingRight: () => 0,
        paddingTop: () => 7,
        paddingBottom: () => 0,
      },
      table: {
        widths: ["*", "auto"],
        body: [[
          { text: "Đan Khuê", style: "caption", bold: true },
          { text: `Trang ${page} / ${total}`, style: "caption", alignment: "right" },
        ]],
      },
    }),
  };

  await pdfMake.createPdf(document).download(`${quote.price ? "bao-gia-tham-khao" : "phieu-yeu-cau-bao-gia"}-${quote.slug}.pdf`);
}
