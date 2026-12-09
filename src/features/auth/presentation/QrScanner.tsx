import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

const SCANNER_ID = "store-qr-reader";

/** True if scanned text is our paper login QR (URL or short code). */
export function isStoreLoginQr(raw: string): boolean {
  const text = raw.trim();
  if (!text) return false;
  if (text === "MD08_LOGIN" || text === "firestore-login") return true;
  try {
    const url = new URL(text);
    return (
      url.pathname.includes("/qr-login") ||
      url.searchParams.get("login") === "qr"
    );
  } catch {
    return text.includes("/qr-login");
  }
}

type Props = {
  onScan: (raw: string) => void;
  onError?: (message: string) => void;
};

export function QrScanner({ onScan, onError }: Props) {
  const [starting, setStarting] = useState(true);
  const [camError, setCamError] = useState<string | null>(null);
  const handled = useRef(false);
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);
  onScanRef.current = onScan;
  onErrorRef.current = onError;

  useEffect(() => {
    handled.current = false;
    const scanner = new Html5Qrcode(SCANNER_ID);
    let stopped = false;
    let running = false;

    async function safeStop() {
      if (!running) {
        try {
          scanner.clear();
        } catch {
          /* not started */
        }
        return;
      }
      try {
        await scanner.stop();
      } catch {
        /* already stopped */
      }
      try {
        scanner.clear();
      } catch {
        /* ignore */
      }
      running = false;
    }

    async function start() {
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 8, qrbox: { width: 240, height: 240 } },
          (decoded) => {
            if (handled.current || stopped) return;
            handled.current = true;
            onScanRef.current(decoded);
            void safeStop();
          },
          () => undefined
        );
        running = true;
        if (stopped) {
          void safeStop();
          return;
        }
        setStarting(false);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Không mở được camera. Cho phép quyền camera hoặc dùng camera điện thoại quét mã giấy.";
        if (!stopped) {
          setCamError(msg);
          setStarting(false);
          onErrorRef.current?.(msg);
        }
      }
    }

    void start();

    return () => {
      stopped = true;
      void safeStop();
    };
  }, []);

  async function scanFromFile(file: File | undefined) {
    if (!file) return;
    try {
      const scanner = new Html5Qrcode(SCANNER_ID + "-file");
      const decoded = await scanner.scanFile(file, false);
      onScanRef.current(decoded);
    } catch {
      const msg = "Không đọc được mã QR từ ảnh. Thử ảnh rõ hơn hoặc dùng camera.";
      setCamError(msg);
      onErrorRef.current?.(msg);
    }
  }

  return (
    <div className="qr-scan">
      {starting && !camError && (
        <p className="qr-scan__status">Đang mở camera…</p>
      )}
      {camError && (
        <>
          <p className="auth__error">
            Không mở được camera trên thiết bị này. Bạn có thể chọn ảnh mã QR
            (in giấy / chụp màn hình) để tiếp tục.
          </p>
          <label className="qr-scan__file">
            Chọn ảnh mã QR
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void scanFromFile(e.target.files?.[0])}
            />
          </label>
        </>
      )}
      <div id={SCANNER_ID} className="qr-scan__viewport" />
      <p className="qr-scan__hint">Hướng camera vào mã QR trên giấy tại quầy</p>
    </div>
  );
}
