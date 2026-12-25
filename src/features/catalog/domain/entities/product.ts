export type ProductVariation = {
  id?: string;
  package: string;
  price?: number;
  quantity: number;
};

export type ProductDescription = {
  field: string;
  value: string;
};

export type Product = {
  id: string;
  name: string;
  image: string | null;
  images: string[];
  description: ProductDescription[];
  import_price: number;
  price: number;
  quantity: number;
  sold: number;
  category: string | null;
  origin: string | null;
  variations: ProductVariation[];
  status: string;
  is_featured: boolean;
};

export type Category = {
  id: string;
  name: string;
  slug?: string;
  status: string;
};
