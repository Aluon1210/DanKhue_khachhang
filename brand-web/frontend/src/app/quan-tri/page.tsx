"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getAccount } from "@/app/actions";
import { ACCOUNT_TOKEN_KEY } from "@/app/phien-tai-khoan";
import { AdminNavigation, sections, type Section } from "./dieu-huong";
import { AccessPanel, Topbar } from "./khung-quan-tri";
import Overview from "./tong-quan";
import "./quan-tri.css";
import QuanLyBaiViet from "./noi-dung-cu";
import Catalogue from "./danh-sach-san-pham";
import CategoryManager from "./quan-ly-danh-muc";
import { ProductClassification } from "./phan-loai-san-pham";
import DanhSachTuVan from "./danh-sach-tu-van";
import QuanLyBinhLuan from "./quan-ly-binh-luan";
import QuanLyFAQ from "./quan-ly-faq";
import BannerManager from "./quan-ly-banner";
import "./ban-lam-viec.css";
import "./he-thong-quan-tri.css";

export default function AdminPage() {
  return <Suspense fallback={<p role="status">Đang mở trang quản trị…</p>}><Workspace/></Suspense>;
}

function Workspace() {
  const params = useSearchParams();
  const [token, setToken] = useState("");
  const [account, setAccount] = useState<Awaited<ReturnType<typeof getAccount>>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const saved = sessionStorage.getItem(ACCOUNT_TOKEN_KEY) || "";
    async function checkAccount() {
      try {
        const current = saved ? await getAccount(saved) : null;
        if (active) { setAccount(current); setToken(saved); }
      } catch {
        if (active) setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void checkAccount();
    return () => { active = false; };
  }, []);

  const role = account?.role || "";
  const requested = params.get("muc") || (role === "author" ? "bai-viet" : "tong-quan");
  // Preserve the legacy product entry point used by authors to reach their articles.
  const section: Section = role === "author" && requested === "san-pham" ? "bai-viet"
    : Object.hasOwn(sections, requested) ? requested as Section : "tong-quan";
  const moderator = role === "admin" || role === "editor";
  const posts = section === "bai-viet" || section === "them-bai-viet";
  const product = ["san-pham","them-san-pham","bien-the","thuong-hieu","danh-muc","the","thuoc-tinh"].includes(section);

  function content() {
    if (loading) return <p className="desk-loading" role="status">Đang kiểm tra tài khoản…</p>;
    if (!moderator && !(role === "author" && posts)) return <AccessPanel denied={Boolean(role)} error={error}/>;
    switch (section) {
      case "tong-quan": return <Overview token={token}/>;
      case "faq": return <QuanLyFAQ token={token}/>;
      case "banner": return <BannerManager token={token}/>;
      case "tu-van": return <DanhSachTuVan token={token}/>;
      case "binh-luan": return <QuanLyBinhLuan token={token} canDelete={role === "admin"}/>;
      case "danh-muc":
      case "danh-muc-bai-viet":
        return <CategoryManager key={section} token={token} posts={section === "danh-muc-bai-viet"}/>;
      case "thuoc-tinh":
      case "thuong-hieu":
      case "the": return <ProductClassification key={section} section={section} token={token}/>;
      case "bai-viet":
      case "them-bai-viet":
        return <QuanLyBaiViet key={section} token={token} role={role} loading={loading} initialCreate={section === "them-bai-viet"}/>;
      default: return <Catalogue key={params.toString()} token={token} access={moderator} loading={loading} variants={section === "bien-the"} create={section === "them-san-pham"}/>;
    }
  }

  return <div className={`admin-page desk enterprise${posts ? " desk-posts" : product ? " desk-hang" : ""}`}>
    {(moderator || role === "author") && <AdminNavigation section={section} token={token} role={role}/>}
    <main className="admin-main"><Topbar section={section} name={account?.name || ""}/>{content()}</main>
  </div>;
}
