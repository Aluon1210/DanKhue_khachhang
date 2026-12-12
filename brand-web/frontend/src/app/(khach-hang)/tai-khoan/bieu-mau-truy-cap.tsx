// Lucian UX/UI Prompt #403 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#403
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { flushSync } from "react-dom";
import ManQuetTruyCap, { TRUY_CAP_CO_CHUYEN_DONG } from "./man-quet-truy-cap";
import "./truy-cap.css";

export type CheDoTruyCap = "login" | "register";

type TruongNhapProps = Omit<ComponentPropsWithoutRef<"input">, "id" | "placeholder"> & {
  nhan: string;
  laMatKhau?: boolean;
};

function TruongNhap({ nhan, laMatKhau, type = "text", ...props }: TruongNhapProps) {
  const id = useId();
  const [hienMatKhau, setHienMatKhau] = useState(false);

  return (
    <div className={laMatKhau ? "u403-f u403-pw" : "u403-f"}>
      <input
        {...props}
        id={id}
        className="u403-in"
        type={laMatKhau && !hienMatKhau ? "password" : type}
        placeholder=" "
      />
      <label htmlFor={id}>{nhan}</label>
      {laMatKhau && (
        <button
          type="button"
          className="u403-eye"
          aria-label={props.name === "password_confirmation" ? "Hiện mật khẩu nhập lại" : "Hiện mật khẩu"}
          aria-pressed={hienMatKhau}
          aria-controls={id}
          onClick={() => setHienMatKhau(!hienMatKhau)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <g className="lid">
              <path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z" />
              <circle cx="10" cy="10" r="2.4" />
            </g>
            <g className="lash">
              <path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6" />
            </g>
          </svg>
        </button>
      )}
    </div>
  );
}

type BieuMauTruyCapProps = {
  cheDo: CheDoTruyCap;
  dangTai: boolean;
  dangGui: boolean;
  loi: string;
  doiCheDo: (cheDo: CheDoTruyCap) => void;
  xoaLoi: () => void;
  guiBieuMau: (duLieu: FormData) => Promise<void>;
};

export default function BieuMauTruyCap({
  cheDo, dangTai, dangGui, loi, doiCheDo, xoaLoi, guiBieuMau,
}: BieuMauTruyCapProps) {
  const dangKy = cheDo === "register";
  const tieuDe = dangKy ? "Tạo tài khoản" : "Đăng nhập";
  const tieuDeRef = useRef<HTMLHeadingElement>(null);
  const cheDoTruoc = useRef(cheDo);
  const khungRef = useRef<HTMLDivElement>(null);
  const canhRef = useRef<HTMLElement>(null);
  const hinhRef = useRef<HTMLDivElement>(null);
  const chuThichRef = useRef<HTMLDivElement>(null);
  const hoatAnhRef = useRef<Animation[]>([]);
  const [email, setEmail] = useState("");
  const [loiXacNhan, setLoiXacNhan] = useState(false);
  const [dangChuyen, setDangChuyen] = useState(false);

  useEffect(() => {
    if (dangChuyen || cheDoTruoc.current === cheDo) return;
    cheDoTruoc.current = cheDo;
    tieuDeRef.current?.focus();
  }, [cheDo, dangChuyen]);

  useEffect(() => {
    const hoatAnh = hoatAnhRef.current;
    return () => hoatAnh.forEach((animation) => animation.cancel());
  }, []);

  async function chuyenBieuMau() {
    const hoatAnh = hoatAnhRef.current;
    if (dangGui || hoatAnh.length) return;
    const tiepTheo = dangKy ? "login" : "register";
    const khung = khungRef.current;
    const choPhepChuyenDong = window.matchMedia("(prefers-reduced-motion: no-preference)");
    setLoiXacNhan(false);
    if (!khung?.animate || !choPhepChuyenDong.matches) {
      doiCheDo(tiepTheo);
      return;
    }

    const canh = canhRef.current;
    const hinh = hinhRef.current;
    const chuThich = chuThichRef.current;
    const canhTruot = canh && hinh && chuThich && window.matchMedia(TRUY_CAP_CO_CHUYEN_DONG).matches;
    const huong = dangKy ? -1 : 1;
    const roiDi = canhTruot ? `translateX(${huong * -18}px)` : "translateY(-8px)";
    const diVao = canhTruot ? `translateX(${huong * -24}px)` : "translateY(10px)";
    const nhipRa = canhTruot ? 175 : 100;
    const nhipVao = canhTruot ? 285 : 180;
    const anKhung = khung.animate([
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: roiDi },
    ], { duration: nhipRa, easing: "ease-in", fill: "both" });
    hoatAnh.push(anKhung);

    // Mảng chéo là một mặt phẳng liên tục, còn nội dung đổi khi biểu mẫu cũ đã mờ.
    if (canhTruot) {
      const kieuHinh = getComputedStyle(hinh);
      const matPhai = kieuHinh.getPropertyValue("--truy-cap-mat-phai").trim();
      const matTrai = kieuHinh.getPropertyValue("--truy-cap-mat-trai").trim();
      const nhipTruot: KeyframeAnimationOptions = {
        duration: 500, easing: "cubic-bezier(.55,.05,.25,1)", fill: "both",
      };
      hoatAnh.push(
        canh.animate([
          { transform: dangKy ? "translateX(0%)" : "translateX(100%)" },
          { transform: dangKy ? "translateX(100%)" : "translateX(0%)" },
        ], nhipTruot),
        hinh.animate([
          { clipPath: dangKy ? matTrai : matPhai },
          { clipPath: dangKy ? matPhai : matTrai },
        ], nhipTruot),
        chuThich.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: nhipRa, easing: "ease-in", fill: "both",
        }),
      );
    }

    setDangChuyen(true);

    function khiDoiChuyenDong() {
      if (!choPhepChuyenDong.matches) {
        hoatAnh.forEach((animation) => animation.finish());
      }
    }
    choPhepChuyenDong.addEventListener("change", khiDoiChuyenDong);
    try {
      await anKhung.finished;
      flushSync(() => doiCheDo(tiepTheo));
      if (choPhepChuyenDong.matches && khungRef.current) {
        const hien: KeyframeAnimationOptions = {
          duration: nhipVao, easing: "cubic-bezier(.18,.7,.25,1)", fill: "both",
        };
        hoatAnh.push(khungRef.current.animate([
          { opacity: 0, transform: diVao },
          { opacity: 1, transform: "none" },
        ], hien));
        if (canhTruot) {
          hoatAnh.push(chuThich.animate([{ opacity: 0 }, { opacity: 1 }], hien));
        }
      }
      await Promise.all(hoatAnh.map((animation) => animation.finished));
    } catch {
      // Việc rời khỏi trang hủy hoạt ảnh đang chạy.
    } finally {
      choPhepChuyenDong.removeEventListener("change", khiDoiChuyenDong);
      hoatAnh.forEach((animation) => animation.cancel());
      hoatAnh.length = 0;
      if (khungRef.current?.isConnected) setDangChuyen(false);
    }
  }

  async function gui(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dangGui || dangChuyen) return;
    const duLieu = new FormData(event.currentTarget);
    if (dangKy && duLieu.get("password") !== duLieu.get("password_confirmation")) {
      setLoiXacNhan(true);
      event.currentTarget.querySelector<HTMLInputElement>('[name="password_confirmation"]')?.focus();
      return;
    }
    await guiBieuMau(duLieu);
  }

  return (
    <div className="tai-khoan-truy-cap" data-mode={cheDo}>
      <header className="truy-cap-dau">
        <Link className="truy-cap-thuong-hieu" href="/" aria-label="Đan Khuê, trang chủ">
          <Image src="/logo-dan-khue-khien.png" alt="" width={38} height={38} loading="eager" />
          Đan Khuê
        </Link>
        <Link className="truy-cap-quay-lai" href="/">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 10h-11m0 0 4-4m-4 4 4 4" /></svg>
          Về trang chủ
        </Link>
      </header>

      <div className="truy-cap-san" data-dang-chuyen={dangChuyen || undefined}>
        <main className="truy-cap-noi-dung" id="noi-dung" tabIndex={-1} inert={dangChuyen}>
          <div className="truy-cap-khung" ref={khungRef} key={cheDo}>
            <h1 ref={tieuDeRef} tabIndex={-1}>{tieuDe}</h1>
            <p className="truy-cap-mo-ta">
              {dangKy
                ? "Nhập địa chỉ giao hàng bạn muốn lưu cho lần đặt hàng sau."
                : "Xem đơn hàng và quản lý thông tin liên hệ."}
            </p>
            {dangTai ? (
              <p className="truy-cap-dang-tai" role="status">Đang kiểm tra phiên đăng nhập…</p>
            ) : (
              <>
                <form
                  key={cheDo}
                  className="ux u403 u403-form"
                  onSubmit={gui}
                  onInput={(event) => {
                    if (event.target instanceof HTMLInputElement && event.target.name.startsWith("password")) {
                      setLoiXacNhan(false);
                    }
                    if (loi) xoaLoi();
                  }}
                >
                  <TruongNhap
                    nhan="Email" name="email" type="email" autoComplete="username" spellCheck={false}
                    autoCapitalize="none" maxLength={190} required readOnly={dangGui}
                    value={email} onChange={(event) => setEmail(event.target.value)}
                  />
                  {dangKy && (
                    <>
                      <div className="truy-cap-hang">
                        <TruongNhap nhan="Họ và tên" name="name" autoComplete="name" maxLength={120} required readOnly={dangGui} />
                        <TruongNhap nhan="Số điện thoại" name="phone" type="tel" autoComplete="tel" maxLength={13} required readOnly={dangGui} />
                      </div>
                      <TruongNhap nhan="Địa chỉ đầy đủ" name="address" autoComplete="street-address" maxLength={500} required readOnly={dangGui} />
                    </>
                  )}
                  <div className="truy-cap-nhom">
                    <TruongNhap
                      nhan="Mật khẩu" name="password" laMatKhau
                      autoComplete={dangKy ? "new-password" : "current-password"}
                      minLength={dangKy ? 8 : undefined} maxLength={72} required readOnly={dangGui}
                      aria-describedby={dangKy ? "truy-cap-goi-y-mat-khau" : undefined}
                    />
                    {dangKy && <p className="truy-cap-goi-y" id="truy-cap-goi-y-mat-khau">Ít nhất 8 ký tự.</p>}
                  </div>
                  {dangKy && (
                    <div className="truy-cap-nhom">
                      <TruongNhap
                        nhan="Nhập lại mật khẩu" name="password_confirmation" laMatKhau
                        autoComplete="new-password" minLength={8} maxLength={72} required readOnly={dangGui}
                        aria-invalid={loiXacNhan || undefined}
                        aria-describedby={loiXacNhan ? "truy-cap-loi-xac-nhan" : undefined}
                      />
                      {loiXacNhan && <p className="truy-cap-loi-truong" id="truy-cap-loi-xac-nhan" role="alert">Hai mật khẩu chưa khớp.</p>}
                    </div>
                  )}
                  {loi && <p className="truy-cap-loi" role="alert">{loi}</p>}
                  <button className="u403-go" type="submit" disabled={dangGui} aria-busy={dangGui}>
                    <span>{tieuDe}</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10h11m0 0-4-4m4 4-4 4" /></svg>
                    {dangGui && <i aria-hidden="true" />}
                  </button>
                  <span className="u403-live" role="status">
                    {dangGui ? (dangKy ? "Đang tạo tài khoản…" : "Đang đăng nhập…") : ""}
                  </span>
                </form>
                <p className="truy-cap-doi-che-do">
                  {dangKy ? "Bạn đã có tài khoản?" : "Bạn chưa có tài khoản?"}{" "}
                  <button
                    type="button" disabled={dangGui}
                    onClick={chuyenBieuMau}
                  >
                    {dangKy ? "Đăng nhập" : "Đăng ký"}
                  </button>
                </p>
              </>
            )}
          </div>
        </main>

        <aside className="truy-cap-canh" ref={canhRef} aria-labelledby="truy-cap-tieu-de-ben">
          <div className="truy-cap-hinh" ref={hinhRef}>
            <ManQuetTruyCap />
            <div className="truy-cap-chu-thich" ref={chuThichRef}>
              <h2 className="truy-cap-tieu-de-anh" id="truy-cap-tieu-de-ben">
                {dangKy ? <>Đặt hàng cùng<br /><strong>Đan Khuê.</strong></> : <>Chào mừng<br /><strong>trở lại.</strong></>}
              </h2>
              <p>
                {dangKy
                  ? "Lưu thông tin liên hệ để dùng lại khi đặt hàng hoặc gửi yêu cầu báo giá."
                  : "Theo dõi đơn hàng và dùng lại thông tin giao hàng đã lưu."}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <footer className="truy-cap-chan">
        <span>Cần hỗ trợ?</span>
        <a href="tel:0989062212">0989 062 212</a>
      </footer>
    </div>
  );
}
