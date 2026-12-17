import { useState, type FormEvent } from "react";
import { authenticate } from "../actions";
import { setAccountToken } from "../phien-tai-khoan";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "./bieu-tuong";
import { sections, type Section } from "./dieu-huong";

export function Topbar({ section, name }: { section: Section; name: string }) {
  return <header className="desk-toolbar">
    <nav aria-label="Đường dẫn"><Link href="/quan-tri">Quản trị</Link><span aria-hidden="true">/</span><strong aria-current="page">{sections[section]}</strong></nav>
    <div className="desk-tools"><Link href="/" target="_blank">Xem website <Icon name="external" size={15}/></Link>
      <Link className="desk-account" href="/tai-khoan" aria-label={name || "Tài khoản"} title={name || "Tài khoản"}><Icon name="user"/>{name && <span>{name}</span>}</Link>
    </div>
  </header>;
}

export function AccessPanel({ denied, error }: { denied: boolean; error: string }) {
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setLoginError("");
    try {
      const result = await authenticate("login", fields);
      if (result.token) {
        setAccountToken(result.token);
        window.location.reload();
      } else {
        setLoginError(result.error || "Chưa đăng nhập được. Vui lòng thử lại.");
      }
    } catch {
      setLoginError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return <section className="desk-access">
    <Image src="/logo-dan-khue-khien.png" alt="Đan Khuê" width={56} height={56}/>
    <h1>{error ? "Không thể kiểm tra tài khoản" : denied ? "Không có quyền truy cập" : "Đăng nhập quản trị"}</h1>
    <p>{error || (denied ? "Tài khoản hiện tại chưa được cấp quyền sử dụng mục này." : "Dùng tài khoản nhân viên Đan Khuê để truy cập không gian quản trị.")}</p>
    {error ? <button className="admin-primary" onClick={() => window.location.reload()}>Thử lại</button> : denied ? <Link href="/tai-khoan" className="admin-primary">Đến trang tài khoản</Link> :
      <form onSubmit={signIn}>
        <label>Email nhân viên<input name="email" type="email" autoComplete="username" required maxLength={190}/></label>
        <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required maxLength={72}/></label>
        {loginError && <p className="admin-error" role="alert">{loginError}</p>}
        <button className="admin-primary" disabled={busy} aria-busy={busy}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</button>
      </form>}
  </section>;
}
