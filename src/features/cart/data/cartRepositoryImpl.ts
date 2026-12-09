import { apiClient } from "../../../core/network/apiClient";
import type { Cart, CartItem } from "../domain/entities/cart";
import type { CartRepository } from "../domain/repositories/cartRepository";

function normalizeItem(raw: Record<string, unknown>): CartItem {
  const product = raw.product_id;
  let productId = "";
  if (typeof product === "string") productId = product;
  else if (product && typeof product === "object") {
    const p = product as Record<string, unknown>;
    productId = String(p.id ?? p._id ?? "");
  }
  return {
    id: String(raw.id ?? raw._id ?? ""),
    product_id: productId,
    name: String(raw.name ?? ""),
    image: (raw.image as string) ?? null,
    package: String(raw.package ?? ""),
    quantity: Number(raw.quantity ?? 0),
    price: Number(raw.price ?? 0),
  };
}

function normalizeCart(data: Record<string, unknown>): Cart {
  const items = Array.isArray(data.items)
    ? data.items.map((i) => normalizeItem(i as Record<string, unknown>))
    : [];
  return {
    id: String(data.id ?? data._id ?? ""),
    user_id: String(data.user_id ?? ""),
    items,
  };
}

export class CartRepositoryImpl implements CartRepository {
  async getCart(): Promise<Cart | { items: [] }> {
    const data = await apiClient.getJson<Record<string, unknown>>("/api/cart");
    if (!data || Array.isArray(data.items) === false && !data.id && !data._id) {
      return { items: [] };
    }
    if (Array.isArray(data.items) && !data.id && !data._id) {
      return { items: [] };
    }
    return normalizeCart(data);
  }

  async addItem(input: {
    product_id: string;
    name: string;
    image?: string | null;
    package: string;
    quantity: number;
    price: number;
  }): Promise<Cart> {
    const data = await apiClient.postJson<Record<string, unknown>>(
      "/api/cart",
      input
    );
    const cart = (data.cart as Record<string, unknown>) ?? data;
    return normalizeCart(cart);
  }

  async updateItem(itemId: string, quantity: number): Promise<Cart> {
    const data = await apiClient.putJson<Record<string, unknown>>(
      `/api/cart/${itemId}`,
      { quantity }
    );
    const cart = (data.cart as Record<string, unknown>) ?? data;
    return normalizeCart(cart);
  }

  async removeItem(itemId: string): Promise<Cart> {
    const data = await apiClient.deleteJson<Record<string, unknown>>(
      `/api/cart/${itemId}`
    );
    const cart = (data.cart as Record<string, unknown>) ?? data;
    return normalizeCart(cart);
  }

  async clear(): Promise<void> {
    await apiClient.deleteJson("/api/cart");
  }
}

export const cartRepository = new CartRepositoryImpl();
