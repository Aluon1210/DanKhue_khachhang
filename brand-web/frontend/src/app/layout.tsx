import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import "./trang-chu-moi.css";
export const metadata: Metadata = { title: "Đan Khuê | Bảo hộ, thiết bị và văn phòng phẩm", description: "Đan Khuê đồng hành cùng doanh nghiệp trong nhu cầu bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trọn gói." };
export default function RootLayout({ children }: LayoutProps<"/">) { return <html lang="vi"><body>{children}</body></html>; }
