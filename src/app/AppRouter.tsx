import { Navigate, Route, Routes } from "react-router-dom";
import { StoreShell } from "../shared/ui/StoreShell";
import { HomePage } from "../features/catalog/presentation/HomePage";
import { ProductDetailPage } from "../features/catalog/presentation/ProductDetailPage";
import { CartPage } from "../features/cart/presentation/CartPage";
import { CheckoutPage } from "../features/orders/presentation/CheckoutPage";
import { OrdersPage } from "../features/orders/presentation/OrdersPage";
import { OrderDetailPage } from "../features/orders/presentation/OrderDetailPage";
import {
  LoginPage,
  RegisterPage,
  QrLoginPage,
  ScanQrPage,
  SetPasswordPage,
} from "../features/auth/presentation/AuthPages";

export function AppRouter() {
  return (
    <StoreShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/scan" element={<ScanQrPage />} />
        <Route path="/qr-login" element={<QrLoginPage />} />
        <Route path="/set-password" element={<SetPasswordPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreShell>
  );
}
