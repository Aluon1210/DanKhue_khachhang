"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { authenticate, getAccount, logout as logoutAction, saveAccountProfile } from "@/app/actions";
import DieuHuongChung from "../dieu-huong-chung";
import "./tai-khoan.css";

type Account = { name: string; email: string; phone: string | null; address: string | null; role: string; created_at: string };
const tokenKey = "dan-khue-account-token";

export default function TaiKhoan() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [profileSaved, setProfileSaved] = useState("");

  const loadAccount = useCallback(async (token: string) => {
    const result = await getAccount(token);
    if (!result) { sessionStorage.removeItem(tokenKey); setAccount(null); return null; }
    setAccount(result);
    setPhone(result.phone || "");
    setAddress(result.address || "");
    return result;
  }, []);
  useEffect(() => {
    const token = sessionStorage.getItem(tokenKey);
    Promise.resolve().then(() => token ? loadAccount(token) : undefined).catch(() => setError("Không thể kết nối máy chủ. Vui lòng tải lại trang.")).finally(() => setLoading(false));
  }, [loadAccount]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    try {
      const result = await authenticate(mode, body);
      if (result.error) throw new Error(result.error);
      if (!result.token) throw new Error("Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.");
      sessionStorage.setItem(tokenKey, result.token);
      const loggedInAccount = await loadAccount(result.token);
      if (mode === "login" && loggedInAccount && ["admin", "editor", "author"].includes(loggedInAccount.role)) {
        router.replace("/quan-tri");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể kết nối máy chủ. Vui lòng thử lại."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError("");
    try {
      const token = sessionStorage.getItem(tokenKey);
      await logoutAction(token || "");
      sessionStorage.removeItem(tokenKey); setAccount(null); setMode("login");
    } catch { setError("Không thể đăng xuất. Vui lòng thử lại."); }
    finally { setBusy(false); }
  }
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setProfileSaved("");
    try {
      const token = sessionStorage.getItem(tokenKey) || "";
      const result = await saveAccountProfile(token, { phone, address });
      if (result.error) throw new Error(result.error);
      if (!result.ok) throw new Error("Chưa lưu được thông tin liên hệ.");
      setAccount((current) => current ? { ...current, phone: result.phone || null, address: result.address || null } : current);
      setProfileSaved("Đã cập nhật thông tin liên hệ.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu thông tin tài khoản.");
    } finally { setBusy(false); }
  }
  return <div className="account-page"><DieuHuongChung /><main className="account-main"><div className="account-intro"><p className="account-eyebrow">ĐAN KHUÊ / TÀI KHOẢN</p><h1>{account ? "Thông tin tài khoản" : "Chào mừng bạn đến với Đan Khuê"}</h1><p>{account ? "Thông tin bạn đã đăng ký với Đan Khuê." : "Tạo tài khoản hoặc đăng nhập để xem thông tin của bạn."}</p></div><section className="account-panel" aria-label="Tài khoản">
    {loading ? <p role="status">Đang tải thông tin tài khoản...</p> : account ? <>
      <h2>Chi tiết tài khoản</h2>
      <dl className="account-details">
        <div><dt>Họ và tên</dt><dd>{account.name}</dd></div>
        <div><dt>Email</dt><dd>{account.email}</dd></div>
        <div><dt>Loại tài khoản</dt><dd>{account.role === "customer" ? "Khách hàng" : "Nhân viên"}</dd></div>
        <div><dt>Ngày tạo</dt><dd>{new Date(account.created_at.includes("T") ? account.created_at : account.created_at.replace(" ", "T") + "Z").toLocaleDateString("vi-VN")}</dd></div>
      </dl>
      <h2>Thông tin liên hệ mặc định</h2>
      <p className="account-form-description">Dùng để điền nhanh thông tin báo giá và giao hàng. Bạn vẫn có thể điều chỉnh khi gửi yêu cầu.</p>
      <form onSubmit={saveProfile}>
        <label>Số điện thoại<input type="tel" autoComplete="tel" required maxLength={13} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Ví dụ: 0912345678" /></label>
        <label>Địa chỉ đầy đủ<input autoComplete="street-address" required maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" /></label>
        {profileSaved && <p role="status">{profileSaved}</p>}
        <button className="account-submit" type="submit" disabled={busy}>{busy ? "Đang lưu..." : "Lưu thông tin liên hệ"}</button>
      </form>
      <button className="account-secondary" onClick={logout} disabled={busy}>Đăng xuất</button>
    </> : <>
      <div className="account-tabs" aria-label="Chọn hình thức truy cập"><button type="button" aria-pressed={mode === "register"} onClick={() => { setMode("register"); setError(""); }}>Tạo tài khoản</button><button type="button" aria-pressed={mode === "login"} onClick={() => { setMode("login"); setError(""); }}>Đăng nhập</button></div>
      <h2>{mode === "register" ? "Tạo tài khoản" : "Đăng nhập"}</h2>
      <form onSubmit={submit} key={mode}>
        {mode === "register" && <>
          <label>Họ và tên<input name="name" autoComplete="name" maxLength={120} required /></label>
          <label>Số điện thoại<input name="phone" type="tel" autoComplete="tel" maxLength={13} required placeholder="Ví dụ: 0912345678" /></label>
          <label>Địa chỉ đầy đủ<input name="address" autoComplete="street-address" maxLength={500} required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" /></label>
        </>}
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={190} required /></label>
        <label>Mật khẩu<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 8 : undefined} maxLength={72} required />{mode === "register" && <small>Ít nhất 8 ký tự.</small>}</label>
        {mode === "register" && <label>Nhập lại mật khẩu<input name="password_confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>}
        <button className="account-submit" type="submit" disabled={busy}>{busy ? "Đang xử lý..." : mode === "register" ? "Tạo tài khoản" : "Đăng nhập"}</button>
      </form>
    </>}{error && <p className="account-error" role="alert">{error}</p>}</section></main></div>;
}
