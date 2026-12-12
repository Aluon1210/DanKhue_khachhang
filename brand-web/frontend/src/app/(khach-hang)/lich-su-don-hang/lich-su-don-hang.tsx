"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getOrderHistory, type OrderHistoryItem } from "./actions";
import { ACCOUNT_TOKEN_KEY, setAccountToken } from "@/app/phien-tai-khoan";

type Filter = "all" | "pending" | "processing" | "completed" | "cancelled";

const statusLabels: Record<OrderHistoryItem["status"], string> = {
  pending_confirmation: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  processing: "Đang xử lý",
  partially_shipped: "Đang giao một phần",
  shipped: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};

const filterLabels: { value: Filter; label: string }[] = [
  { value: "all", label: "Tất cả đơn hàng" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "processing", label: "Đang xử lý" },
  { value: "completed", label: "Đã giao" },
  { value: "cancelled", label: "Đã hủy" },
];

function getFilter(status: OrderHistoryItem["status"]): Filter {
  if (status === "pending_confirmation" || status === "confirmed") return "pending";
  if (status === "delivered") return "completed";
  if (status === "cancelled") return "cancelled";
  return "processing";
}

function formatCurrency(amount: string) {
  return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(Number(amount))} ₫`;
}

function formatDate(value: string | null) {
  if (!value) return "Chưa ghi nhận ngày tạo";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "long" }).format(new Date(value));
}

export default function LichSuDonHang() {
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    const token = sessionStorage.getItem(ACCOUNT_TOKEN_KEY);
    if (!token) {
      setAuthenticated(false);
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      const result = await getOrderHistory(token);
      setAuthenticated(result.authenticated);
      setOrders(result.orders);
      if (!result.authenticated) setAccountToken(null);
    } catch {
      setError("Chưa thể tải lịch sử đơn hàng. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadOrders);
  }, [loadOrders]);

  const visibleOrders = useMemo(
    () => filter === "all" ? orders : orders.filter((order) => getFilter(order.status) === filter),
    [filter, orders],
  );

  return (
    <main id="noi-dung" tabIndex={-1} className="order-history-main">
      <div className="order-history-heading">
        <div>
          <p className="order-history-breadcrumb"><Link href="/">Trang chủ</Link><span aria-hidden="true">/</span>Tài khoản</p>
          <h1>Lịch sử đơn hàng</h1>
          <p className="order-history-lead">Theo dõi tình trạng các đơn hàng được đặt bằng email tài khoản của bạn.</p>
        </div>
        {authenticated && (
          <Link className="order-history-shop-link" href="/tim-kiem">
            Tiếp tục mua sắm <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      {!loading && !authenticated && !error ? (
        <section className="order-history-message" aria-labelledby="order-history-login-title">
          <div className="order-history-message-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none">
              <path d="M24 5 41 13v11c0 10.1-7.3 16.4-17 19C14.3 40.4 7 34.1 7 24V13l17-8Z" />
              <path d="M18 23.5 22 27l8-8" />
            </svg>
          </div>
          <h2 id="order-history-login-title">Đăng nhập để xem đơn hàng</h2>
          <p>Lịch sử chỉ hiển thị những đơn hàng có email trùng với tài khoản đang đăng nhập.</p>
          <Link href="/tai-khoan" className="order-history-primary">Đăng nhập tài khoản</Link>
        </section>
      ) : loading ? (
        <section className="order-history-loading" aria-label="Đang tải lịch sử đơn hàng" aria-busy="true">
          <span /><span /><span />
        </section>
      ) : error ? (
        <section className="order-history-message order-history-error" role="alert">
          <h2>Không tải được lịch sử đơn hàng</h2>
          <p>{error}</p>
          <button type="button" className="order-history-primary" onClick={() => void loadOrders()}>Thử lại</button>
        </section>
      ) : (
        <section className="order-history-content" aria-label="Các đơn hàng">
          <div className="order-history-filters" role="group" aria-label="Lọc đơn hàng theo trạng thái">
            {filterLabels.map((option) => (
              <button
                type="button"
                key={option.value}
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          {orders.length === 0 ? (
            <div className="order-history-empty">
              <div className="order-history-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path d="m6 15 18-9 18 9v20L24 44 6 35V15Z" />
                  <path d="m6 15 18 9 18-9M24 24v20M15 10l18 9" />
                </svg>
              </div>
              <h2>Bạn chưa có đơn hàng nào</h2>
              <p>Khi đơn hàng được đặt bằng email tài khoản này, thông tin sẽ xuất hiện tại đây.</p>
              <Link href="/tim-kiem" className="order-history-primary">Khám phá sản phẩm</Link>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="order-history-filter-empty">
              <p>Không có đơn hàng phù hợp với trạng thái này.</p>
              <button type="button" onClick={() => setFilter("all")}>Xem tất cả đơn hàng</button>
            </div>
          ) : (
            <div className="order-history-list">
              {visibleOrders.map((order) => (
                <article className="order-history-row" key={order.orderCode}>
                  <div className="order-history-order">
                    <span className="order-history-order-label">Mã đơn hàng</span>
                    <strong>{order.orderCode}</strong>
                    <time dateTime={order.createdAt ?? undefined}>{formatDate(order.createdAt)}</time>
                  </div>
                  <div className="order-history-status">
                    <span className={`order-history-status-dot status-${order.status}`} aria-hidden="true" />
                    <span>{statusLabels[order.status]}</span>
                  </div>
                  <div className="order-history-summary">
                    <span>{order.itemCount} sản phẩm</span>
                    <strong>{formatCurrency(order.totalVnd)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
