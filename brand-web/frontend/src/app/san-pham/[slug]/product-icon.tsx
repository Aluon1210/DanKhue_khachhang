// Bộ biểu tượng nét dùng thống nhất cho album, báo giá và thông tin liên hệ.
export default function BieuTuong({ name }: { name: "zoom" | "left" | "right" | "close" | "minus" | "plus" | "quote" | "list" | "link" | "phone" | "mail" | "file" | "cart" | "image" }) {
  const paths = {
    zoom: "M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5M7 10.5h7M10.5 7v7",
    left: "m14 6-6 6 6 6",
    right: "m10 6 6 6-6 6",
    close: "m6 6 12 12M6 18 18 6",
    minus: "M5 12h14",
    plus: "M5 12h14M12 5v14",
    quote: "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-3M8 2h8v4H8V2ZM7 11h10M7 15h7",
    list: "M9 6h12M9 12h12M9 18h12m-18-12 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2",
    link: "m10 13 4-4m-6 6-1 1a4.2 4.2 0 0 1-6-6l4-4a4.2 4.2 0 0 1 6 0m2 3 1-1a4.2 4.2 0 0 1 6 6l-4 4a4.2 4.2 0 0 1-6 0",
    phone: "M8 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-4l-5-2-2 2a14 14 0 0 1-6-6l2-2-2-5Z",
    mail: "M3 5h18v14H3V5Zm0 0 9 8 9-8",
    file: "M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8M8 16h8",
    cart: "M2 3h3l3 12h11l2-8H6M9 21h.01M18 21h.01",
    image: "M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h.01",
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
