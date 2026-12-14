import type { ReactNode } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";

export default function ThuGonTrangChu({ tieuDe, children }: { tieuDe: string; children: ReactNode }) {
  return (
    <details className="home-mobile-details">
      <summary>
        <span>{tieuDe}</span>
        <BieuTuong name="chevronDown" />
      </summary>
      <div className="home-mobile-details-content">{children}</div>
    </details>
  );
}
