import type { Cart } from "../entities/cart";

export interface CartRepository {
  getCart(): Promise<Cart | { items: [] }>;
  addItem(input: {
    product_id: string;
    name: string;
    image?: string | null;
    package: string;
    quantity: number;
    price: number;
  }): Promise<Cart>;
  updateItem(itemId: string, quantity: number): Promise<Cart>;
  removeItem(itemId: string): Promise<Cart>;
  clear(): Promise<void>;
}
