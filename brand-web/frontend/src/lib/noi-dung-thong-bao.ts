type LienHe = {
  name: string;
  phone: string;
  company?: string;
  email?: string | null;
  address?: string;
};

type MatHang = {
  name?: string;
  sku?: string;
  variantName?: string;
  quantity?: number | string;
  unit?: string;
};

type YeuCau = { code: string; contact: LienHe; note: string } & (
  | { kind: "consultation" }
  | { kind: "quote"; items: MatHang[] }
  | { kind: "order"; items: MatHang[]; subtotal: number }
);

const mauTin = {
  quote: { title: "YÊU CẦU BÁO GIÁ", action: "Liên hệ khách để gửi báo giá." },
  order: { title: "YÊU CẦU ĐẶT HÀNG", action: "Đơn đang chờ xác nhận. Liên hệ khách để chốt đơn và hẹn giao hàng." },
  consultation: { title: "YÊU CẦU TƯ VẤN", action: "Gọi lại cho khách để tư vấn." },
};

const so = new Intl.NumberFormat("vi-VN");

function dongSanPham(item: MatHang) {
  const quantity = typeof item.quantity === "number" ? so.format(item.quantity) : item.quantity;
  const amount = [quantity, item.unit].filter(Boolean).join(" ");
  return [
    `• ${item.name || "Sản phẩm"}`,
    amount && `  Số lượng: ${amount}`,
    item.variantName && `  Quy cách: ${item.variantName}`,
    item.sku && `  Mã hàng: ${item.sku}`,
  ].filter(Boolean).join("\n");
}

export function soanThongBao(request: YeuCau) {
  const { code, contact, note, kind } = request;
  const { title, action } = mauTin[kind];
  const subject = `${title} · ${code}`;
  const lienHe = [
    kind === "order" ? "Thông tin nhận hàng" : "Thông tin liên hệ",
    `${contact.name} · ${contact.phone}`,
    contact.company && `Đơn vị: ${contact.company}`,
    contact.email && `Email: ${contact.email}`,
    contact.address && `${kind === "order" ? "Giao đến" : "Địa chỉ"}: ${contact.address}`,
  ].filter(Boolean).join("\n");

  const sections = [`${subject}\n${action}`];
  if (request.kind !== "consultation" && request.items.length) {
    const heading = request.kind === "order" ? "Sản phẩm khách đặt" : "Sản phẩm cần báo giá";
    if (request.kind === "order") sections.push(`Tiền hàng: ${so.format(request.subtotal)} ₫`);
    sections.push([`${heading} (${request.items.length})`, ...request.items.map(dongSanPham)].join("\n"));
  }
  sections.push(lienHe);
  if (note) sections.push(`${kind === "consultation" ? "Khách cần tư vấn" : "Ghi chú của khách"}\n${note}`);
  return { subject, text: sections.join("\n\n") };
}
