import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider";
import { isStoreLoginQr, QrScanner } from "./QrScanner";
import "./AuthPages.css";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(phone, password);
      navigate(from, { replace: true });
    } catch {
      setError("Sai số điện thoại hoặc mật khẩu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Đăng nhập</h1>
      <form onSubmit={onSubmit}>
        <label>
          Số điện thoại
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xxxxxxxx"
            inputMode="tel"
          />
        </label>
        <label>
          Mật khẩu
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="auth__error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Đang vào…" : "Đăng nhập"}
        </button>
      </form>
      <p className="auth__alt">
        Có mã giấy tại quầy? <Link to="/scan">Quét QR để vào</Link>
      </p>
      <p className="auth__alt">
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </div>
  );
}

/**
 * In-app camera: scan paper QR → unlock phone login form.
 * Paper QR (from Admin print/test) encodes this store's /qr-login URL.
 */
export function ScanQrPage() {
  const navigate = useNavigate();
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannerKey, setScannerKey] = useState(0);

  function handleScan(raw: string) {
    if (!isStoreLoginQr(raw)) {
      setScanError(
        "Mã QR không phải mã đăng nhập cửa hàng. Thử mã giấy tại quầy."
      );
      setScannerKey((k) => k + 1);
      return;
    }
    navigate("/qr-login", { replace: true, state: { scanned: true } });
  }

  return (
    <div className="auth auth--scan">
      <p className="auth__eyebrow">Ứng dụng cửa hàng</p>
      <h1>Quét mã QR</h1>
      <p className="auth__lead">
        Quét mã in trên giấy tại quầy, rồi nhập số điện thoại để vào tài khoản.
      </p>
      <QrScanner
        key={scannerKey}
        onScan={handleScan}
        onError={setScanError}
      />
      {scanError && <p className="auth__error">{scanError}</p>}
      <p className="auth__alt">
        Đã quét bằng camera điện thoại?{" "}
        <Link to="/qr-login">Nhập số điện thoại tại đây</Link>
      </p>
      <p className="auth__alt">
        <Link to="/login">Đăng nhập bằng mật khẩu</Link>
      </p>
    </div>
  );
}

/** After paper QR scan (in-app or phone camera). Phone required; password optional. */
export function QrLoginPage() {
  const { qrLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const scanned = Boolean(
    (location.state as { scanned?: boolean } | null)?.scanned
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { needsPassword } = await qrLogin({
        phone,
        password: password.trim() || undefined,
        name: name.trim() || undefined,
      });
      if (needsPassword) {
        navigate("/set-password", { replace: true, state: { fromQr: true } });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Không đăng nhập được. Thử lại.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <p className="auth__eyebrow">
        {scanned ? "Đã quét mã giấy" : "Đăng nhập sau khi quét QR"}
      </p>
      <h1>Nhập số điện thoại</h1>
      <p className="auth__lead">
        Số điện thoại bắt buộc. Mật khẩu tuỳ chọn. Cùng một số ĐT dùng chung một
        tài khoản (ví dụ người trong nhà).
      </p>
      <form onSubmit={onSubmit}>
        <label>
          Số điện thoại <span className="auth__required">*</span>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xxxxxxxx"
            inputMode="tel"
            autoComplete="tel"
            autoFocus
          />
        </label>
        <label>
          Tên gọi (tuỳ chọn)
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Chị Lan"
          />
        </label>
        <label>
          Mật khẩu (tuỳ chọn)
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Để trống nếu chưa đặt"
            autoComplete="current-password"
          />
        </label>
        <p className="auth__hint">
          Nên đặt mật khẩu sau khi vào để bảo vệ đơn hàng và địa chỉ giao.
        </p>
        {error && <p className="auth__error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Đang vào…" : "Vào mua hàng"}
        </button>
      </form>
      <p className="auth__alt">
        Chưa quét mã? <Link to="/scan">Mở camera quét QR giấy</Link>
      </p>
      <p className="auth__alt">
        Đã có mật khẩu? <Link to="/login">Đăng nhập đầy đủ</Link>
      </p>
    </div>
  );
}

export function SetPasswordPage() {
  const { setPassword, needsPassword, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromQr = Boolean(
    (location.state as { fromQr?: boolean } | null)?.fromQr
  );
  const [password, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/scan" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Hai mật khẩu không khớp.");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu cần ít nhất 6 ký tự.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await setPassword(password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đặt được mật khẩu. Thử lại.");
    } finally {
      setBusy(false);
    }
  }

  function skip() {
    navigate("/", { replace: true });
  }

  return (
    <div className="auth">
      <h1>Đặt mật khẩu</h1>
      <p className="auth__lead">
        {fromQr || needsPassword
          ? "Đặt mật khẩu để bảo vệ tài khoản và xem lịch sử thông báo. Nếu bỏ qua, bạn có thể phải liên hệ cửa hàng để đặt mật khẩu sau."
          : "Cập nhật mật khẩu bảo vệ tài khoản."}
      </p>
      <form onSubmit={onSubmit}>
        <label>
          Mật khẩu mới
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPwd(e.target.value)}
            minLength={6}
            autoComplete="new-password"
          />
        </label>
        <label>
          Nhập lại mật khẩu
          <input
            required
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            minLength={6}
            autoComplete="new-password"
          />
        </label>
        {error && <p className="auth__error">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Đang lưu…" : "Lưu mật khẩu"}
        </button>
      </form>
      {(fromQr || needsPassword) && (
        <button type="button" className="auth__skip" onClick={skip}>
          Để sau — tiếp tục mua hàng
        </button>
      )}
    </div>
  );
}

export function RegisterPage() {
  const { register, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onRegister(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await register(fullName, phone, password);
      setHint(res.otp ? `OTP (dev): ${res.otp}` : "Kiểm tra OTP trên server console.");
      setStep("otp");
    } catch {
      setError("Không đăng ký được. Số ĐT có thể đã tồn tại.");
    } finally {
      setBusy(false);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await verifyOtp({
        phone,
        otp,
        full_name: fullName,
        password,
      });
      navigate("/", { replace: true });
    } catch {
      setError("OTP không đúng hoặc đã hết hạn.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <h1>Đăng ký</h1>
      {step === "form" ? (
        <form onSubmit={onRegister}>
          <label>
            Họ tên
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
          <label>
            Số điện thoại
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label>
            Mật khẩu
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Đang gửi OTP…" : "Nhận OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={onVerify}>
          {hint && <p className="auth__hint">{hint}</p>}
          <label>
            Mã OTP
            <input
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
          </label>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Đang xác minh…" : "Xác minh & vào cửa hàng"}
          </button>
        </form>
      )}
      <p className="auth__alt">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
      <p className="auth__alt">
        Hoặc <Link to="/scan">quét QR giấy tại quầy</Link>
      </p>
    </div>
  );
}
