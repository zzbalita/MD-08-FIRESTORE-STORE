import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./OrderAlerts.css";
import { apiClient } from "../../core/network/apiClient";

type Feed = { ids: string[]; kind: string; userId: string };

export default function OrderAlerts({ userId }: { userId: string }) {
  const [feed, setFeed] = useState<Feed | null>(null);
  useEffect(() => {
    let stopped = false;
    let busy = false;
    let previous = "";
    async function refresh() {
      if (document.hidden || stopped || busy) return;
      busy = true;
      try {
        const data = await apiClient.getJson<Feed>("/api/orders/alerts");
        if (stopped || data.userId !== userId || data.kind !== "delivered") return;
        const signature = data.ids.join(",");
        if (signature !== previous) {
          window.dispatchEvent(new Event("order-alert-update"));
          previous = signature;
        }
        setFeed(data);
      } catch {
        if (!stopped) setFeed(null);
      } finally {
        busy = false;
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [userId]);

  if (!feed) return null;
  const key = "order-alerts:" + feed.kind + ":" + feed.userId;
  const seen = new Set((localStorage.getItem(key) || "").split(","));
  const unread = feed.ids.filter(id => !seen.has(id));
  const id = unread[0];
  if (!id) return null;
  const dismiss = () => {
    seen.add(id);
    localStorage.setItem(key, Array.from(seen).filter(Boolean).slice(-100).join(","));
    setFeed({ ...feed, ids: unread.slice(1) });
  };

  return (
    <aside className="order-alert" role="status" aria-live="polite">
      <Link to={"/orders/" + id} onClick={dismiss}>
        <strong>Đã giao đơn #{id.slice(-6).toUpperCase()}</strong>
        <span>Xem đơn hàng → {unread.length > 1 && " · Còn " + (unread.length - 1) + " thông báo"}</span>
      </Link>
      <button type="button" aria-label="Đóng thông báo" onClick={dismiss}>×</button>
    </aside>
  );
}
