export type OrderItem = {
  id?: string;
  product_id: string;
  name: string;
  image?: string | null;
  package: string;
  quantity: number;
  price: number;
};

export type ShippingAddress = {
  full_name: string;
  phone_number: string;
  province: string;
  district: string;
  ward: string;
  street: string;
};
export type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";

export type Order = {
  id: string;
  status: string;
  shipping_fee: number;
  total_amount: number;
  payment_method: string;
  items: OrderItem[];
  address: ShippingAddress;
  createdAt?: string;
};
