// Lucian UX/UI Prompt #403 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#403
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { flushSync } from "react-dom";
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

// Đường mạch trang trí ở hai mép trang; mỗi vết có một xung sáng chạy dọc theo.
const VET_MACH = [
  "M0 140H70l50 50v140h140",
  "M0 300h40l40 40h100l30 30h120",
  "M0 470h150l40 40v50h110",
  "M0 640h90l40-40h110",
  "M0 780h60l50-50v-30h90",
  "M30 0v60l40 40h90l40-40V0",
  "M0 880h120l30-30h110l30 30v20",
];
const NUT_MACH = [[260, 330], [330, 370], [300, 560], [240, 600], [200, 700], [70, 100], [160, 100], [40, 300], [110, 730]];

function NenMach({ ben }: { ben: "trai" | "phai" }) {
  return (
    <svg className={`truy-cap-mach truy-cap-mach-${ben}`} viewBox="0 0 360 900" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {VET_MACH.map((d) => <path key={d} className="vet" d={d} />)}
      {VET_MACH.map((d, i) => (
        <path key={`x${d}`} className="xung" d={d} pathLength={1000} style={{ animationDelay: `${-i * 1.3}s` }} />
      ))}
      {NUT_MACH.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4} />)}
    </svg>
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
  const sanRef = useRef<HTMLDivElement>(null);
  const tamRef = useRef<HTMLDivElement>(null);
  const chuThichRef = useRef<HTMLDivElement>(null);
  const anhRef = useRef<HTMLDivElement>(null);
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

    const san = sanRef.current;
    const tam = tamRef.current;
    const chuThich = chuThichRef.current;
    const anh = anhRef.current;
    const xoayTam = san && tam && chuThich && window.matchMedia("(min-width: 901px)").matches;
    const chay = (phanTu: Element, khungHinh: Keyframe[], tuyChon: KeyframeAnimationOptions) => {
      const animation = phanTu.animate(khungHinh, { fill: "both", ...tuyChon });
      hoatAnh.push(animation);
      return animation;
    };
    const diRa = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }];
    const diVao = [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }];
    const giamToc = "cubic-bezier(.2,.7,.2,1)";

    flushSync(() => setDangChuyen(true));

    // Tấm nền là một nửa mặt phẳng có cạnh chéo quay quanh chân cạnh ở đáy khung.
    // Nửa đầu: cạnh chéo của mảng cũ gập xuống, quét qua biểu mẫu tới khi phủ kín khung.
    // Nửa sau: tấm dựng lên quanh chân cạnh chéo của mảng mới, nhường chỗ cho biểu mẫu.
    // Hai nửa nối nhau với cùng vận tốc góc nên cú quét không bị khựng ở giữa.
    let vaoCanh: () => void;
    if (xoayTam) {
      const { width: rong, height: cao } = san.getBoundingClientRect();
      const nghieng = (Math.atan2(rong * 0.08, cao) * 180) / Math.PI;
      const canhTam = Math.ceil(Math.hypot(rong, cao) * 2);
      const chanPhai = rong * 0.58;
      const chanTrai = rong * 0.5;
      // Góc 0 là cạnh dựng đứng với tấm nằm bên phải; -90 là tấm phủ kín phía trên đáy.
      const gocPhai = -nghieng;
      const gocTrai = -180 - nghieng;
      const datChan = (x: number) => {
        Object.assign(tam.style, {
          width: `${canhTam}px`, height: `${canhTam}px`,
          left: `${x}px`, top: `${cao - canhTam / 2}px`,
        });
      };
      const xoay = (tu: number, den: number) => [
        { transform: `rotate(${tu}deg)` },
        { transform: `rotate(${den}deg)` },
      ];
      const nhipGap = 440;
      const nhipDung = 600;

      datChan(dangKy ? chanTrai : chanPhai);
      const gapXuong = chay(tam, xoay(dangKy ? gocTrai : gocPhai, -90), {
        duration: nhipGap, easing: "cubic-bezier(.5,0,.75,.3)",
      });
      chay(tam, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out", fill: "backwards" });
      // Biểu mẫu chỉ lùi nhẹ để cạnh tấm quét qua nó, thay vì biến mất trước khi bị che.
      chay(khung, [{ opacity: 1, transform: "none" }, { opacity: 0.35, transform: "scale(.98)" }], {
        duration: nhipGap, easing: "ease-in",
      });
      for (const dong of chuThich.children) chay(dong, diRa, { duration: 200, easing: "ease-in" });
      if (anh) chay(anh, [{ transform: "none" }, { transform: "scale(1.06)" }], { duration: nhipGap, easing: "ease-in" });

      vaoCanh = () => {
        hoatAnh.splice(hoatAnh.indexOf(gapXuong), 1);
        gapXuong.cancel();
        datChan(dangKy ? chanPhai : chanTrai);
        // Độ dốc đầu đường cong bù cho thời lượng dài hơn để giữ nguyên vận tốc góc lúc nối.
        chay(tam, xoay(-90, dangKy ? gocPhai : gocTrai), {
          duration: nhipDung, easing: "cubic-bezier(.16,.61,.25,1)",
        });
        chay(tam, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: nhipDung - 200, easing: "ease-out" });
        chay(khung, [{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "none" }], {
          duration: 460, delay: 140, easing: giamToc,
        });
        if (anh) chay(anh, [{ transform: "scale(1.06)" }, { transform: "none" }], { duration: 820, easing: giamToc });
        [...chuThich.children].forEach((dong, thuTu) => chay(dong, diVao, {
          duration: 440, delay: 300 + thuTu * 70, easing: giamToc,
        }));
      };
    } else {
      chay(khung, diRa, { duration: 140, easing: "ease-in" });
      vaoCanh = () => chay(khung, diVao, { duration: 300, easing: giamToc });
    }

    function khiDoiChuyenDong() {
      if (!choPhepChuyenDong.matches) {
        hoatAnh.forEach((animation) => animation.finish());
      }
    }
    choPhepChuyenDong.addEventListener("change", khiDoiChuyenDong);
    try {
      await Promise.all(hoatAnh.map((animation) => animation.finished));
      flushSync(() => doiCheDo(tiepTheo));
      if (choPhepChuyenDong.matches && khung.isConnected) vaoCanh();
      await Promise.all(hoatAnh.map((animation) => animation.finished));
    } catch {
      // Việc rời khỏi trang hủy hoạt ảnh đang chạy.
    } finally {
      if (tam) tam.hidden = true;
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
      <NenMach ben="trai" />
      <NenMach ben="phai" />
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

      <div className="truy-cap-san" ref={sanRef} data-dang-chuyen={dangChuyen || undefined}>
        <main className="truy-cap-noi-dung" id="noi-dung" tabIndex={-1} inert={dangChuyen}>
          <div className="truy-cap-khung" ref={khungRef}>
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
          <div className="truy-cap-hinh">
            <div className="truy-cap-anh" ref={anhRef} aria-hidden="true">
              <Image src="/mu-bao-ho-tai-khoan.webp" alt="" fill sizes="(min-width: 901px) 46vw, 1px" />
            </div>
            <div className="truy-cap-chu-thich" ref={chuThichRef}>
              <p className="truy-cap-nhan-phu">Tài khoản khách hàng</p>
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

        <div className="truy-cap-tam" ref={tamRef} aria-hidden="true" hidden={!dangChuyen} />
      </div>

      <footer className="truy-cap-chan">
        <span>Cần hỗ trợ?</span>
        <a href="tel:0989062212">0989 062 212</a>
      </footer>
    </div>
  );
}
