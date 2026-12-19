"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getOrderHistory, type HistoryKind, type HistoryStatus, type HistoryProduct, type OrderHistoryItem } from "./actions";
import { ACCOUNT_TOKEN_CHANGE, ACCOUNT_TOKEN_KEY, setAccountToken } from "@/app/phien-tai-khoan";

const kinds = { all: "Tất cả", order: "Đơn hàng", request: "Báo giá & tư vấn" } as const;
const labels: Record<HistoryStatus, string> = {
  pending_confirmation: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  processing: "Đang xử lý",
  partially_shipped: "Đang giao một phần",
  shipped: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
  new: "Đã tiếp nhận",
  done: "Đã xử lý",
  closed: "Đã đóng",
};
const requestStatuses = ["new", "processing", "done", "closed"];
const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const date = new Intl.DateTimeFormat("vi-VN", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
});
const time = new Intl.DateTimeFormat("vi-VN", { timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });
const dateLabels = { all: "Ngày giao dịch", order: "Ngày đặt hàng", request: "Ngày gửi yêu cầu" } as const;

function ProductThumbnail({ imageId }: { imageId: number | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="order-history-thumbnail" aria-hidden="true">
      {imageId && !failed ? (
        <Image src={`/api/anh-san-pham/${imageId}`} alt="" width={64} height={64} onError={() => setFailed(true)} />
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="16" rx="2"/>
          <circle cx="9" cy="9" r="1.5"/>
          <path d="m4 17 5-4 3 2 4-4 4 4"/>
        </svg>
      )}
    </span>
  );
}

function ProductRows({ items, quote }: { items: HistoryProduct[]; quote: boolean }) {
  return (
    <table className="order-history-products" role="table" aria-label={quote ? "Sản phẩm yêu cầu báo giá" : "Sản phẩm trong đơn hàng"}>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Sản phẩm</th>
          <th scope="col" role="columnheader">Loại sản phẩm</th>
          <th scope="col" role="columnheader">Số lượng</th>
          <th scope="col" role="columnheader" className={quote ? "order-history-quote-cell" : undefined}>
            {quote ? "Báo giá" : "Đơn giá"}
          </th>
          {!quote && <th scope="col" role="columnheader">Thành tiền</th>}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {items.map((item, index) => (
          <tr key={index} role="row">
            <th scope="row" role="rowheader">
              <span className="order-history-product">
                <ProductThumbnail key={item.imageId} imageId={item.imageId} />
                <span>
                  <strong>{item.name}</strong>
                  {item.sku && <small>SKU {item.sku}</small>}
                  {item.specification && <small>{item.specification}</small>}
                </span>
              </span>
            </th>
            <td role="cell"><span aria-hidden="true">Loại sản phẩm</span>{item.category || "—"}</td>
            <td role="cell"><span aria-hidden="true">Số lượng</span>{item.quantity}</td>
            <td role="cell" className={quote ? "order-history-quote-cell" : undefined}>
              <span aria-hidden="true">{quote ? "Báo giá" : "Đơn giá"}</span>
              {item.price === null ? <span className="order-history-unpriced">Chưa có giá</span> : money.format(item.price)}
            </td>
            {!quote && (
              <td role="cell">
                <span aria-hidden="true">Thành tiền</span>
                <strong>{item.total === null ? "—" : money.format(item.total)}</strong>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function HistoryEntry({ entry }: { entry: OrderHistoryItem }) {
  const createdAt = entry.createdAt ? new Date(entry.createdAt) : null;
  const dateLabel = entry.kind === "request" && entry.items.length
    ? "Ngày gửi yêu cầu báo giá"
    : dateLabels[entry.kind];

  return (
    <details className="order-history-row">
      <summary>
        <strong className="order-history-code">{entry.code}</strong>
        <span className="order-history-date">
          <span className="order-history-date-label">{dateLabel}</span>
          {createdAt && entry.createdAt ? (
            <time dateTime={entry.createdAt}>{date.format(createdAt)} <small>{time.format(createdAt)}</small></time>
          ) : "—"}
        </span>
        <span className="order-history-kind">{kinds[entry.kind]}</span>
        <span className="order-history-status">{labels[entry.status]}</span>
        <span className="order-history-summary">
          {entry.totalVnd !== null ? <><strong>{money.format(entry.totalVnd)}</strong>
            <small>{entry.quantityTotal.toLocaleString("vi-VN")} sản phẩm</small></> : "—"}
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div className="order-history-detail">
        {entry.items.length > 0 && <ProductRows items={entry.items} quote={entry.kind === "request"} />}
        {entry.kind === "request" ? (
          <dl className="order-history-request-details">
            <div>
              <dt>Mô tả yêu cầu</dt>
              <dd>{entry.quoteDetails?.description || entry.message || "Không có mô tả bổ sung."}</dd>
            </div>
            <div>
              <dt>Lời nhắn</dt>
              <dd>{entry.quoteDetails?.note || "Không có lời nhắn."}</dd>
            </div>
          </dl>
        ) : !entry.items.length && (
          <p>{entry.message || "Chưa có chi tiết sản phẩm."}</p>
        )}
      </div>
    </details>
  );
}

type Result = Awaited<ReturnType<typeof getOrderHistory>>;
const initial = { kind: "all" as HistoryKind, status: "", page: 1 };

export default function LichSuDonHang() {
  const [query, setQuery] = useState(initial);
  const [result, setResult] = useState<Result | undefined>(undefined);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
      const data = token ? await getOrderHistory(token, query.kind, query.status, query.page) : null;
      if (!active) return;
      if (token && !data) setAccountToken(null);
      setResult(data);
    }
    function resetSession() {
      active = false;
      setResult(undefined);
      setError(false);
      setQuery({ ...initial });
    }
    window.addEventListener(ACCOUNT_TOKEN_CHANGE, resetSession);
    void load().catch(() => { if (active) setError(true); });
    return () => {
      active = false;
      window.removeEventListener(ACCOUNT_TOKEN_CHANGE, resetSession);
    };
  }, [query]);

  function update(next: typeof initial) {
    setResult(undefined);
    setError(false);
    setQuery({ ...next });
  }

  const filtered = query.kind !== "all" || !!query.status || query.page > 1;
  const empty = result && !result.orders.length && !filtered;
  return (
    <main id="noi-dung" tabIndex={-1} className="order-history-main">
      <nav className="order-history-breadcrumb" aria-label="Đường dẫn">
        <Link href="/">Trang chủ</Link> / <Link href="/tai-khoan">Tài khoản</Link>
      </nav>
      <div className="order-history-heading">
        <h1>Lịch sử đơn hàng</h1>
        {result !== null && !empty && <Link href="/danh-muc/bao-ho-lao-dong">Tiếp tục mua sắm <span aria-hidden="true">→</span></Link>}
      </div>
      {error ? (
        <section className="order-history-message" role="alert">
          <h2>Chưa tải được lịch sử đơn hàng</h2>
          <p>Kiểm tra kết nối và thử lại.</p>
          <button type="button" onClick={() => update(query)}>Thử lại</button>
        </section>
      ) : result === null || empty ? (
        <section className="order-history-message">
          <svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 15 18-9 18 9v20L24 44 6 35V15Z M6 15l18 9 18-9M24 24v20M15 10l18 9" />
          </svg>
          {result === null ? <>
            <h2>Đăng nhập để xem lịch sử</h2>
            <p>Theo dõi đơn hàng và yêu cầu báo giá đã gửi từ tài khoản của bạn.</p>
            <Link href="/tai-khoan?next=lich-su-don-hang">Đăng nhập</Link>
          </> : <>
            <h2>Bạn chưa có đơn hàng hoặc yêu cầu nào</h2>
            <p>Đơn hàng và yêu cầu báo giá bạn gửi khi đăng nhập sẽ xuất hiện tại đây.</p>
            <Link href="/danh-muc/bao-ho-lao-dong">Khám phá sản phẩm</Link>
          </>}
        </section>
      ) : (
        <section className="order-history-content" aria-label="Đơn hàng và yêu cầu">
          <div className="order-history-tools">
            <div role="group" aria-label="Loại giao dịch">
              {(Object.keys(kinds) as HistoryKind[]).map(kind => (
                <button type="button" key={kind} aria-pressed={kind === query.kind}
                  onClick={() => update({ ...initial, kind })}>{kinds[kind]}</button>
              ))}
            </div>
            <select aria-label="Lọc theo trạng thái" value={query.status}
              onChange={event => update({ ...query, status: event.target.value, page: 1 })}>
              <option value="">Tất cả trạng thái</option>
              {Object.entries(labels).filter(([value]) => query.kind === "all" || value === "processing"
                || requestStatuses.includes(value) === (query.kind === "request")).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          {!result ? <p className="order-history-feedback" role="status">Đang tải lịch sử…</p>
            : !result.orders.length ? (
              <div className="order-history-feedback" role="status">
                <p>Không có kết quả phù hợp.</p>
                <button type="button" onClick={() => update(initial)}>Xem tất cả</button>
              </div>
            ) : (
              <>
                <div className="order-history-list-head" aria-hidden="true">
                  <span>Mã giao dịch</span>
                  <span>{dateLabels[query.kind]}</span>
                  <span>Loại giao dịch</span>
                  <span>Trạng thái</span>
                  <span>Tổng tiền</span>
                </div>
                <div className="order-history-list">
                  {result.orders.map(entry => <HistoryEntry key={entry.kind + entry.code} entry={entry} />)}
                </div>
                {(query.page > 1 || result.hasNext) && (
                  <nav className="order-history-pages" aria-label="Phân trang">
                    <button type="button" disabled={query.page === 1} onClick={() => update({ ...query, page: query.page - 1 })}>Trang trước</button>
                    <span>Trang {query.page}</span>
                    <button type="button" disabled={!result.hasNext} onClick={() => update({ ...query, page: query.page + 1 })}>Trang sau</button>
                  </nav>
                )}
              </>
            )}
        </section>
      )}
    </main>
  );
}
