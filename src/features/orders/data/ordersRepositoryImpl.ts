import { apiClient } from "../../../core/network/apiClient";
import type { Order, OrderItem, ShippingAddress } from "../domain/entities/order";
import type { OrdersRepository } from "../domain/repositories/ordersRepository";

function normalizeOrder(raw: Record<string, unknown>): Order {
  const addr = (raw.address ?? {}) as Record<string, unknown>;
  const items = Array.isArray(raw.items)
    ? (raw.items as Record<string, unknown>[]).map((it) => ({
        id: String(it.id ?? it._id ?? ""),
        product_id: String(it.product_id ?? ""),
        name: String(it.name ?? ""),
        image: (it.image as string) ?? null,
        package: String(it.package ?? ""),
        quantity: Number(it.quantity ?? 0),
        price: Number(it.price ?? 0),
      }))
    : [];

  return {
    id: String(raw.id ?? raw._id ?? ""),
    status: String(raw.status ?? ""),
    shipping_fee: Number(raw.shipping_fee ?? 0),
    total_amount: Number(raw.total_amount ?? 0),
    payment_method: String(raw.payment_method ?? "cash"),
    items,
    address: {
      full_name: String(addr.full_name ?? ""),
      phone_number: String(addr.phone_number ?? ""),
      province: String(addr.province ?? ""),
      district: String(addr.district ?? ""),
      ward: String(addr.ward ?? ""),
      street: String(addr.street ?? ""),
    },
    createdAt: raw.createdAt as string | undefined,
  };
}

export class OrdersRepositoryImpl implements OrdersRepository {
  async createCashOrder(input: {
    items: OrderItem[];
    address: ShippingAddress;
    shipping_fee: number;
    total_amount: number;
  }): Promise<Order> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/orders/cash-order",
      {
        items: input.items,
        address: input.address,
        shipping_fee: input.shipping_fee,
        payment_method: "cash",
        total_amount: input.total_amount,
      }
    );
    return normalizeOrder(data);
  }

  async listMyOrders(status?: string): Promise<Order[]> {
    try {
      const data = await apiClient.getJson<unknown>("/api/orders/my-orders", {
        status,
      });
      const list = Array.isArray(data)
        ? data
        : Array.isArray((data as { data?: unknown }).data)
          ? ((data as { data: unknown[] }).data as unknown[])
          : [];
      return list.map((o) => normalizeOrder(o as Record<string, unknown>));
    } catch {
      return [];
    }
  }

  async getOrder(id: string): Promise<Order> {
    const data = await apiClient.getJson<Record<string, unknown>>(
      `/api/orders/${id}`
    );
    return normalizeOrder(data);
  }
}

export const ordersRepository = new OrdersRepositoryImpl();
