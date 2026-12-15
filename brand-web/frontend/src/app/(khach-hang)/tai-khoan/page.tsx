"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { authenticate, getAccount, logout as logoutAction, saveAccountProfile } from "@/app/actions";
import { ACCOUNT_TOKEN_KEY, setAccountToken } from "@/app/phien-tai-khoan";
import BieuMauTruyCap, { type CheDoTruyCap } from "./bieu-mau-truy-cap";
import "./tai-khoan.css";

type Account = { name: string; email: string; phone: string | null; address: string | null; role: string; created_at: string };

export default function TaiKhoan() {
  const router = useRouter();
  const [mode, setMode] = useState<CheDoTruyCap>("login");
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [profileSaved, setProfileSaved] = useState("");

  const loadAccount = useCallback(async (token: string) => {
    const result = await getAccount(token);
    if (!result) { setAccountToken(null); setAccount(null); return null; }
    setAccount(result);
    setPhone(result.phone || "");
    setAddress(result.address || "");
    return result;
  }, []);
  useEffect(() => {
    const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
    Promise.resolve().then(() => token ? loadAccount(token) : undefined).catch(() => setError("Không thể kết nối máy chủ. Vui lòng tải lại trang.")).finally(() => setLoading(false));
  }, [loadAccount]);

  async function submit(form: FormData) {
    if (busy) return;
    setError("");
    setBusy(true);
    const body = Object.fromEntries(form.entries());
    try {
      const result = await authenticate(mode, body);
      if (result.error || !result.token) {
        setError(result.error || "Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.");
        return;
      }
      setAccountToken(result.token);
      const loggedInAccount = await loadAccount(result.token);
      if (!loggedInAccount) {
        setError("Chưa tải được thông tin tài khoản. Vui lòng đăng nhập lại.");
      } else if (new URLSearchParams(window.location.search).get("next") === "lich-su-don-hang") {
        router.replace("/lich-su-don-hang");
      } else if (mode === "login" && ["admin", "editor", "author"].includes(loggedInAccount.role)) {
        router.replace("/quan-tri");
      }
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true); setError("");
    try {
      const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
      await logoutAction(token || "");
      setAccountToken(null); setAccount(null); setMode("login");
    } catch { setError("Không thể đăng xuất. Vui lòng thử lại."); }
    finally { setBusy(false); }
  }
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setProfileSaved("");
    try {
      const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY) || "";
      const result = await saveAccountProfile(token, { phone, address });
      if (result.error) throw new Error(result.error);
      if (!result.ok) throw new Error("Chưa lưu được thông tin liên hệ.");
      setAccount((current) => current ? { ...current, phone: result.phone || null, address: result.address || null } : current);
      setProfileSaved("Đã cập nhật thông tin liên hệ.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu thông tin tài khoản.");
    } finally { setBusy(false); }
  }
  if (loading || !account) {
    return (
      <BieuMauTruyCap
        cheDo={mode} dangTai={loading} dangGui={busy} loi={error}
        guiBieuMau={submit} xoaLoi={() => setError("")}
        doiCheDo={(cheDo) => {
          setMode(cheDo);
          setError("");
        }}
      />
    );
  }

  return <div className="account-page"><main id="noi-dung" tabIndex={-1} className="account-main"><div className="account-intro"><p className="account-eyebrow">ĐAN KHUÊ / TÀI KHOẢN</p><h1>Thông tin tài khoản</h1><p>Thông tin bạn đã đăng ký với Đan Khuê.</p></div><section className="account-panel" aria-label="Tài khoản">
      <h2>Chi tiết tài khoản</h2>
      <dl className="account-details">
        <div><dt>Họ và tên</dt><dd>{account.name}</dd></div>
        <div><dt>Email</dt><dd>{account.email}</dd></div>
        <div><dt>Loại tài khoản</dt><dd>{account.role === "customer" ? "Khách hàng" : "Nhân viên"}</dd></div>
        <div><dt>Ngày tạo</dt><dd>{new Date(account.created_at.includes("T") ? account.created_at : account.created_at.replace(" ", "T") + "Z").toLocaleDateString("vi-VN")}</dd></div>
      </dl>
      <Link className="text-link" href="/lich-su-don-hang">Lịch sử đơn hàng →</Link>
      <h2>Thông tin liên hệ mặc định</h2>
      <p className="account-form-description">Dùng để điền nhanh thông tin báo giá và giao hàng. Bạn vẫn có thể điều chỉnh khi gửi yêu cầu.</p>
      <form onSubmit={saveProfile}>
        <label>Số điện thoại<input type="tel" autoComplete="tel" required maxLength={13} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Ví dụ: 0912345678" /></label>
        <label>Địa chỉ đầy đủ<input autoComplete="street-address" required maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" /></label>
        {profileSaved && <p role="status">{profileSaved}</p>}
        <button className="account-submit" type="submit" disabled={busy}>{busy ? "Đang lưu..." : "Lưu thông tin liên hệ"}</button>
      </form>
      <button className="account-secondary" onClick={logout} disabled={busy}>Đăng xuất</button>
      {error && <p className="account-error" role="alert">{error}</p>}
    </section></main></div>;
}
