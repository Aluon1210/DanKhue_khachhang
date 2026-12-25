"use client";

import Image from "next/image";
import { useState } from "react";

const doiTac = [
  { name: "SOL E&C", src: "/doi-tac-sol-ec.webp" },
  { name: "DELTA", src: "/doi-tac-delta.webp" },
  { name: "Sông Đá 5", src: "/doi-tac-song-da-5.webp" },
  { name: "NEWTECONS", src: "/doi-tac-newtecons.webp" },
  { name: "VINACONEX", src: "/doi-tac-vinaconex.webp" },
] as const;

export default function DoiTacTrangChu() {
  const [huong, datHuong] = useState<1 | -1>(1);

  return (
    <section className="dk-container home-section dtc" id="doi-tac" aria-labelledby="home-partners-title">
      <div className="dtc-heading">
        <h2 id="home-partners-title">Đối tác</h2>
      </div>
      <div className="dtc-frame">
        <button className="dtc-arrow dtc-arrow-prev" type="button" aria-label="Chuyển đối tác sang trái" onClick={() => datHuong(-1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <div className="dtc-rail" role="region" aria-label="Danh sách đối tác">
          <div className="dtc-track" data-direction={huong}>
            {[0, 1].map((lanLap) => (
              <div className="dtc-luot" aria-hidden={lanLap === 1} key={lanLap}>
                {doiTac.map((item) => (
                  <figure className="dtc-logo" key={`${lanLap}-${item.name}`}>
                    <Image src={item.src} alt={lanLap === 0 ? `Logo ${item.name}` : ""} width={300} height={192} sizes="(max-width: 599px) 44vw, (max-width: 959px) 24vw, 230px" />
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
        <button className="dtc-arrow dtc-arrow-next" type="button" aria-label="Chuyển đối tác sang phải" onClick={() => datHuong(1)}>
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}
