"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import "./anh-giai-phap.css";

const giaiPhap = [
  {
    name: "Bảo hộ lao động",
    description: "Trang bị cho người lao động với các nhóm hàng như mũ, áo phản quang, giày và găng tay bảo hộ.",
    image: "/khong-gian-bao-ho.jpg",
    href: "/danh-muc/bao-ho-lao-dong",
  },
  {
    name: "Thiết bị vật tư",
    description: "Tìm thiết bị, dụng cụ và vật tư theo nhu cầu vận hành thực tế của doanh nghiệp.",
    image: "/khong-gian-thiet-bi.jpg",
    href: "/danh-muc/thiet-bi-vat-tu",
  },
  {
    name: "Văn phòng phẩm trọn gói",
    description: "Tập hợp giấy in, bìa hồ sơ, bút viết và những vật dụng cần thiết cho công việc mỗi ngày.",
    image: "/khong-gian-van-phong-pham.jpg",
    href: "/danh-muc/van-phong-pham-tron-goi",
  },
  {
    name: "Trang phục và đồng phục",
    description: "Trao đổi về kiểu dáng, kích cỡ và yêu cầu in thêu cho trang phục của đơn vị.",
    image: "/xuong-dong-phuc.png",
    href: "/danh-muc/trang-phuc-dong-phuc",
  },
  {
    name: "Nội thất văn phòng",
    description: "Tìm bàn ghế, tủ kệ và các giải pháp lưu trữ cho không gian làm việc.",
    image: "/nhom-ban-ghe.png",
    href: "/danh-muc/thiet-bi-vat-tu#ban-ghe",
  },
];

function viTri(index: number, chon: number, total: number) {
  const half = Math.floor(total / 2);
  return ((index - chon + total + half) % total) - half;
}

export default function AnhGiaiPhap() {
  const [trangThai, datTrangThai] = useState({ chon: 0, truoc: 0 });
  const deckRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLButtonElement>(null);
  const total = giaiPhap.length;
  const dangChon = trangThai.chon;
  const current = giaiPhap[dangChon];

  useLayoutEffect(() => {
    if (deckRef.current?.contains(document.activeElement)) {
      centerRef.current?.focus({ preventScroll: true });
    }
  }, [dangChon]);

  function chon(index: number) {
    datTrangThai(cu => (cu.chon === index ? cu : { chon: index, truoc: cu.chon }));
  }

  function move(step: number) {
    chon((dangChon + step + total) % total);
  }

  return (
    <div className="supply-gallery" role="group" aria-labelledby="home-gallery-title">
      <div className="supply-gallery-controls">
        <button type="button" aria-label="Giải pháp trước" onClick={() => move(-1)}>‹</button>
        <span aria-live="polite" aria-atomic="true">{dangChon + 1} / {total}</span>
        <button type="button" aria-label="Giải pháp tiếp theo" onClick={() => move(1)}>›</button>
      </div>
      <div className="supply-gallery-deck" ref={deckRef}>
        {giaiPhap.map((item, index) => {
          const position = viTri(index, dangChon, total);
          const positionTruoc = viTri(index, trangThai.truoc, total);
          // Thẻ vòng từ mép này sang mép kia: không trượt ngang qua cả dãy mà mờ đi rồi hiện lại.
          const vongQua = Math.abs(position - positionTruoc) > 2;
          return (
            <button
              type="button"
              className="supply-gallery-card"
              key={item.name}
              ref={position === 0 ? centerRef : undefined}
              data-position={position}
              data-wrap={vongQua ? (dangChon % 2 ? "a" : "b") : undefined}
              aria-pressed={position === 0}
              aria-label={item.name}
              onClick={() => chon(index)}
            >
              <span className="supply-gallery-photo">
                <Image src={item.image} alt="" fill draggable={false} sizes="(max-width: 1072px) 56vw, 600px" />
              </span>
              <strong aria-hidden="true">{item.name}</strong>
            </button>
          );
        })}
      </div>
      <div className="supply-gallery-detail" key={dangChon}>
        <p>{current.description}</p>
        <Link className="home-text-link" href={current.href} aria-label={`Xem giải pháp ${current.name}`}>
          Xem giải pháp <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
