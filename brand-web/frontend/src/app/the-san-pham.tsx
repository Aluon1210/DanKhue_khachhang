import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import BieuTuong from "./bieu-tuong-trang-chu";
import "./the-san-pham.css";

export type GiaTheSanPham = { listPrice: string; salePrice: string | null; unit: string | null };

export type DuLieuTheSanPham = {
  id?: string;
  name: string;
  image: string | null;
  description: string | null;
  priceDetails: GiaTheSanPham | null;
  href: string;
};

export type TheSanPhamProps = {
  product: DuLieuTheSanPham;
  action?: string;
  onAction?: () => void;
  onAddToCart?: () => void;
  style?: CSSProperties;
};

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

export default function TheSanPham({
  product, action = "Nhận báo giá", onAction, onAddToCart, style,
}: TheSanPhamProps) {
  const { id, name, image, description, priceDetails, href } = product;
  const label = <span>{action}</span>;
  const title = onAction
    ? <Link href={href} className="home-product-title-link">{name}</Link>
    : name;
  const actionButton = onAction && (
    <button
      className="home-product-link home-product-link--quote" type="button"
      aria-label={`${action}: ${name}`} title={onAddToCart && action} onClick={onAction}
    >{label}</button>
  );
  const unit = priceDetails?.unit && <span className="home-product-unit"> / {priceDetails.unit}</span>;
  const content = (
    <>
      <div className="home-product-image">
        {image ? (
          <>
            <Image src={image} alt={name} fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 280px" />
          </>
        ) : <BieuTuong name="box" />}
      </div>
      <div className="home-product-copy">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
        {priceDetails && <div className="home-product-prices">
          {priceDetails.salePrice ? <>
            <span className="home-product-list-price"><span className="visually-hidden">Giá niêm yết: </span><del>{priceDetails.listPrice}</del></span>
            <span><span className="visually-hidden">Giá khuyến mãi: </span><strong className="home-product-price">{priceDetails.salePrice}</strong>{unit}</span>
          </> : <span><span className="visually-hidden">Đơn giá: </span><strong className="home-product-price">{priceDetails.listPrice}</strong>{unit}</span>}
        </div>}
        {onAddToCart ? <div className="home-product-actions">
          {actionButton}
          <button
            className="home-product-link home-product-link--quote home-product-link--cart" type="button"
            aria-label={`Thêm vào giỏ hàng: ${name}`} title="Thêm vào giỏ hàng" onClick={onAddToCart}
          ><BieuTuong name="cartPlus" /></button>
        </div> : actionButton || <span className="home-product-link">{label}</span>}
      </div>
    </>
  );

  return (
    <li id={id} className="u039-row" style={style}>
      {onAction
        ? <div className="home-product">
            <Link href={href} className="home-product-card-link" aria-label={`Xem chi tiết sản phẩm: ${name}`} tabIndex={-1} />
            {content}
          </div>
        : <Link href={href} className="home-product">{content}</Link>}
    </li>
  );
}
