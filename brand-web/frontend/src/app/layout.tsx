import type { Metadata } from "next";
import localFont from "next/font/local";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import "./trang-chu-moi.css";
import "./(khach-hang)/san-pham/[slug]/chi-tiet-san-pham.css";
import "./mobile-ui.css";

const beVietnamPro = localFont({
  src: "../../public/phong-chu/be-vietnam-pro-variable.ttf",
  weight: "400 700",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = { title: "Đan Khuê | Bảo hộ, thiết bị và văn phòng phẩm", description: "Đan Khuê đồng hành cùng doanh nghiệp trong nhu cầu bảo hộ lao động, thiết bị vật tư và văn phòng phẩm trọn gói." };
export default function RootLayout({ children }: LayoutProps<"/">) { return <html lang="vi"><body className={beVietnamPro.variable}>{children}</body></html>; }
