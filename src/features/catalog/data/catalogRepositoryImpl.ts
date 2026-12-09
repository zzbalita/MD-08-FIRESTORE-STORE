import { apiClient } from "../../../core/network/apiClient";
import type { Category, Product } from "../domain/entities/product";
import type { CatalogRepository } from "../domain/repositories/catalogRepository";

function asList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const o = data as Record<string, unknown>;
    if (Array.isArray(o.data)) return o.data as T[];
    if (Array.isArray(o.products)) return o.products as T[];
  }
  return [];
}

function normalizeProduct(raw: Record<string, unknown>): Product {
  const id = String(raw.id ?? raw._id ?? "");
  return {
    id,
    name: String(raw.name ?? ""),
    image: (raw.image as string) ?? null,
    images: Array.isArray(raw.images) ? (raw.images as string[]) : [],
    description: Array.isArray(raw.description)
      ? (raw.description as Product["description"])
      : [],
    import_price: Number(raw.import_price ?? 0),
    price: Number(raw.price ?? 0),
    quantity: Number(raw.quantity ?? 0),
    sold: Number(raw.sold ?? 0),
    category: (raw.category as string) ?? null,
    origin: (raw.origin as string) ?? null,
    variations: Array.isArray(raw.variations)
      ? (raw.variations as Product["variations"])
      : [],
    status: String(raw.status ?? ""),
    is_featured: Boolean(raw.is_featured),
  };
}

export class CatalogRepositoryImpl implements CatalogRepository {
  async listProducts(params?: {
    category?: string;
    featured?: boolean;
  }): Promise<Product[]> {
    try {
      const query: Record<string, unknown> = {};
      if (params?.category) query.category = params.category;
      if (params?.featured) query.featured = true;
      const data = await apiClient.getJson<unknown>("/api/products", query);
      return asList<Record<string, unknown>>(data).map(normalizeProduct);
    } catch {
      return [];
    }
  }

  async getProduct(id: string): Promise<Product> {
    const data = await apiClient.getJson<Record<string, unknown>>(
      `/api/products/${id}`
    );
    return normalizeProduct(data);
  }

  async listCategories(): Promise<Category[]> {
    try {
      const data = await apiClient.getJson<unknown>("/api/categories");
      return asList<Record<string, unknown>>(data).map((c) => ({
        id: String(c.id ?? c._id ?? ""),
        name: String(c.name ?? ""),
        slug: c.slug as string | undefined,
        status: String(c.status ?? ""),
      }));
    } catch {
      return [];
    }
  }

  async searchProducts(q: string): Promise<Product[]> {
    try {
      const data = await apiClient.getJson<unknown>("/api/products/search", {
        q,
      });
      return asList<Record<string, unknown>>(data).map(normalizeProduct);
    } catch {
      return [];
    }
  }
}

export const catalogRepository = new CatalogRepositoryImpl();
