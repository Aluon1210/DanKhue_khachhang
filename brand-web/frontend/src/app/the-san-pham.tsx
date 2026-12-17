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
  onAction?: () => void;
  style?: CSSProperties;
} & (
  | { href: string; selected?: never; onToggle?: never }
  | { href: string; selected: boolean; onToggle: () => void }
  | { selected: boolean; onToggle: () => void }
);

export function LuoiSanPham({ children, animate, collapsed, style }: {
  children: ReactNode;
  animate?: boolean;
  collapsed?: boolean;
  style?: CSSProperties;
}) {
  return (
    <ul data-collapsed={collapsed} className={`dk-product-grid u039-list${animate ? " is-changing" : ""}`} style={style}>
      {children}
    </ul>
  );
}

export default function TheSanPham(props: TheSanPhamProps) {
  const { id, name, image, description, action, onAction, style } = props;
  const actionIcon = typeof props.onToggle === "function"
    ? props.selected ? "check" : "quote"
    : typeof onAction === "function" ? "quote" : "arrow";
  const label = <>{action} <BieuTuong name={actionIcon} /></>;
  const hasIndependentDetailLink = "href" in props && (typeof onAction === "function" || typeof props.onToggle === "function");
  const title = hasIndependentDetailLink
    ? <Link href={props.href} className="home-product-title-link">{name}</Link>
    : name;
  const content = (
    <>
      <div className="home-product-image">
        {image ? (
          <Image src={image} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 280px" />
        ) : <BieuTuong name="box" />}
      </div>
      <div className="home-product-copy">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
        {typeof onAction === "function" ? (
          <button
            className="home-product-link home-product-link--quote" type="button"
            aria-label={`${action}: ${name}`} onClick={onAction}
          >{label}</button>
        ) : typeof props.onToggle === "function" ? (
          <button
            className="home-product-link home-product-link--quote" type="button" aria-pressed={props.selected}
            aria-label={`${props.selected ? "Bỏ khỏi yêu cầu báo giá" : "Thêm vào yêu cầu báo giá"}: ${name}`} onClick={props.onToggle}
          >{label}</button>
        ) : <span className="home-product-link">{label}</span>}
      </div>
    </>
  );
  const selectable = typeof props.onToggle === "function";

  return (
    <li id={id} className="u039-row" style={style}>
      {typeof onAction === "function"
        ? <div className="home-product">{content}</div>
        : "href" in props && selectable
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
