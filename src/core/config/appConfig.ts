export const APP_CONFIG = {
  storeName: "Tiệm Thịt Heo Nhà",
  tagline: "Thịt heo tươi mỗi ngày — nguồn rõ, gói đúng cân.",
  apiUrl: (import.meta.env.VITE_API_URL as string) || "http://localhost:5000",
  shippingFeeDefault: 20000,
} as const;
