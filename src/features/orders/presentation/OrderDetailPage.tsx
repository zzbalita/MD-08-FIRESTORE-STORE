import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ordersRepository } from "../data/ordersRepositoryImpl";
import type { Order, OrderItem } from "../domain/entities/order";
import { useAuth } from "../../../app/providers/AuthProvider";
import { apiClient } from "../../../core/network/apiClient";
import { formatVnd } from "../../../shared/lib/format";
import "./OrderDetailPage.css";

const STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  delivered: "Đã giao hàng",
  cancelled: "Đã hủy",
};

type ReviewDraft = {
  rating: number;
  content: string;
  submitting: boolean;
  done: boolean;
  message: string | null;
  error: string | null;
};

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openReviewKey, setOpenReviewKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    setLoading(true);
    setError(null);
    const refresh = () => ordersRepository
      .getOrder(id)
      .then(setOrder)
      .catch(() => setError("Không tìm thấy đơn hàng."))
      .finally(() => setLoading(false));
    refresh();
    window.addEventListener("order-alert-update", refresh);
    return () => window.removeEventListener("order-alert-update", refresh);
  }, [isAuthenticated, id]);

  function getDraft(key: string): ReviewDraft {
    return (
      drafts[key] ?? {
        rating: 5,
        content: "",
        submitting: false,
        done: false,
        message: null,
        error: null,
      }
    );
  }

  function patchDraft(key: string, patch: Partial<ReviewDraft>) {
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...getDraft(key), ...patch },
    }));
  }

  async function submitReview(item: OrderItem, key: string) {
    const draft = getDraft(key);
    patchDraft(key, { submitting: true, error: null, message: null });
    try {
      await apiClient.postJson("/api/comments", {
        product_id: item.product_id,
        rating: draft.rating,
        content: draft.content.trim(),
      });
      patchDraft(key, {
        submitting: false,
        done: true,
        message: "Cảm ơn bạn đã đánh giá sản phẩm!",
      });
      setOpenReviewKey(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Không thể gửi đánh giá. Có thể bạn đã đánh giá sản phẩm này rồi.";
      const alreadyDone = msg.includes("409") || msg.toLowerCase().includes("đã đánh giá");
      patchDraft(key, {
        submitting: false,
        done: alreadyDone,
        error: alreadyDone ? null : msg,
        message: alreadyDone ? "Bạn đã đánh giá sản phẩm này." : null,
      });
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="order-detail">
        <p className="order-detail__empty">
          <Link to="/login">Đăng nhập</Link> để xem chi tiết đơn hàng.
        </p>
      </div>
    );
  }

  if (loading) {
    return <div className="order-detail"><p>Đang tải đơn hàng…</p></div>;
  }

  if (error || !order) {
    return (
      <div className="order-detail">
        <p className="order-detail__empty">{error || "Không tìm thấy đơn hàng."}</p>
        <Link to="/orders" className="order-detail__back">← Quay lại đơn hàng</Link>
      </div>
    );
  }

  const canReview = order.status === "delivered";
  const subtotal = Math.max(0, order.total_amount - order.shipping_fee);
  const fullAddress = [
    order.address.street,
    order.address.ward,
    order.address.district,
    order.address.province,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="order-detail">
      <Link to="/orders" className="order-detail__back">
        ← Đơn hàng của tôi
      </Link>

      <div className="order-detail__head">
        <div>
          <h1>Đơn hàng #{order.id.slice(-6).toUpperCase()}</h1>
          {order.createdAt && (
            <p className="order-detail__date">
              {new Date(order.createdAt).toLocaleString("vi-VN")}
            </p>
          )}
        </div>
        <span className={`orders__status orders__status--${order.status}`}>
          {STATUS_LABELS[order.status] || order.status}
        </span>
      </div>

      <section className="order-detail__card">
        <h2>Thông tin giao hàng</h2>
        <p><strong>{order.address.full_name}</strong> · {order.address.phone_number}</p>
        <p className="order-detail__addr">{fullAddress || "Chưa có địa chỉ"}</p>
      </section>

      <section className="order-detail__card">
        <h2>Sản phẩm ({order.items.length})</h2>
        <ul className="order-detail__items">
          {order.items.map((item, idx) => {
            const key = item.product_id || `${idx}`;
            const draft = getDraft(key);
            const isOpen = openReviewKey === key;

            return (
              <li key={key + idx} className="order-detail__item">
                <div className="order-detail__item-row">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="order-detail__thumb"
                    />
                  )}
                  <div className="order-detail__item-info">
                    <strong>{item.name}</strong>
                    <span className="order-detail__item-meta">
                      {item.package} × {item.quantity}
                    </span>
                  </div>
                  <div className="order-detail__item-right">
                    <strong>{formatVnd(item.price * item.quantity)}</strong>
                    {canReview && !draft.done && (
                      <button
                        type="button"
                        className="order-detail__review-btn"
                        onClick={() => setOpenReviewKey(isOpen ? null : key)}
                      >
                        {isOpen ? "Đóng" : "★ Đánh giá"}
                      </button>
                    )}
                    {draft.done && (
                      <span className="order-detail__reviewed-badge">✓ Đã đánh giá</span>
                    )}
                  </div>
                </div>

                {draft.message && (
                  <p className="order-detail__review-ok">{draft.message}</p>
                )}

                {canReview && isOpen && !draft.done && (
                  <div className="order-detail__review-box">
                    <div className="order-detail__stars" role="radiogroup" aria-label="Chọn số sao">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`order-detail__star ${star <= draft.rating ? "is-on" : ""}`}
                          onClick={() => patchDraft(key, { rating: star })}
                          aria-label={`${star} sao`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="order-detail__star-label">{draft.rating}/5 sao</span>
                    </div>

                    <textarea
                      rows={3}
                      placeholder="Chia sẻ cảm nhận của bạn về sản phẩm (tùy chọn)…"
                      value={draft.content}
                      onChange={(e) => patchDraft(key, { content: e.target.value })}
                    />

                    {draft.error && (
                      <p className="order-detail__review-err">{draft.error}</p>
                    )}

                    <button
                      type="button"
                      className="order-detail__submit-btn"
                      disabled={draft.submitting}
                      onClick={() => submitReview(item, key)}
                    >
                      {draft.submitting ? "Đang gửi…" : "Gửi đánh giá"}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="order-detail__card order-detail__totals">
        <div>
          <span>Tạm tính</span>
          <span>{formatVnd(subtotal)}</span>
        </div>
        <div>
          <span>Phí giao hàng</span>
          <span>{formatVnd(order.shipping_fee)}</span>
        </div>
        <div className="order-detail__grand">
          <strong>Tổng cộng</strong>
          <strong>{formatVnd(order.total_amount)}</strong>
        </div>
      </section>
    </div>
  );
}
