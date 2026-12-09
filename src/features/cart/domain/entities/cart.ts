export type CartItem = {
  id: string;
  product_id: string;
  name: string;
  image: string | null;
  package: string;
  quantity: number;
  price: number;
};

export type Cart = {
  id: string;
  user_id: string;
  items: CartItem[];
};
