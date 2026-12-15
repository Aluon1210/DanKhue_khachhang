import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";
import "./the-san-pham.css";

type TheSanPhamProps = {
  id?: string;
  name: string;
  image: string | null;
  description: string | null;
  action: string;
  style?: CSSProperties;
} & (
  | { href: string; selected?: never; onToggle?: never }
  | { href: string; selected: boolean; onToggle: () => void }
  | { selected: boolean; onToggle: () => void }
);

export function LuoiSanPham({ children, animate, style }: {
  children: ReactNode;
  animate?: boolean;
  style?: CSSProperties;
}) {
  return (
    <ul className={`dk-product-grid u039-list${animate ? " is-changing" : ""}`} style={style}>
      {children}
    </ul>
  );
}

export default function TheSanPham(props: TheSanPhamProps) {
  const { id, name, image, description, action, style } = props;
  const label = <>{action} <BieuTuong name="arrow" /></>;
  const content = (
    <>
      <div className="home-product-image">
        {image ? (
          <Image src={image} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 280px" />
        ) : <BieuTuong name="box" />}
      </div>
      <div className="home-product-copy">
        <h3>{name}</h3>
        {description && <p>{description}</p>}
        {typeof props.onToggle === "function" ? (
          <button
            className="home-product-link" type="button" aria-pressed={props.selected}
            aria-label={`${props.selected ? "Bỏ chọn" : action}: ${name}`} onClick={props.onToggle}
          >{label}</button>
        ) : <span className="home-product-link">{label}</span>}
      </div>
    </>
  );
  const selectable = typeof props.onToggle === "function";

  return (
    <li id={id} className="u039-row" style={style}>
      {"href" in props && selectable
        ? <div className="home-product">
            <Link href={props.href} className="home-product-card-link" aria-label={`Xem chi tiết sản phẩm: ${name}`} />
            {content}
          </div>
        : "href" in props
          ? <Link href={props.href} className="home-product">{content}</Link>
        : <div className="home-product">{content}</div>}
    </li>
  );
}
