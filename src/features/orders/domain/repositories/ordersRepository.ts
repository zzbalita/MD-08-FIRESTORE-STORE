import type { Order, OrderItem, ShippingAddress } from "../entities/order";

export interface OrdersRepository {
  createCashOrder(input: {
    items: OrderItem[];
    address: ShippingAddress;
    shipping_fee: number;
    total_amount: number;
  }): Promise<Order>;
  listMyOrders(status?: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order>;
}
