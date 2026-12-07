import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

interface QrScannerProps {
  onScan: (token: string) => void;
  onError?: (message: string) => void;
}

export default function QrScanner({ onScan, onError }: QrScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [active, setActive] = useState(false);
  const scannedRef = useRef(false);

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, []);

  const startScanner = async () => {
    if (active) return;
    scannedRef.current = false;
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decoded) => {
          if (scannedRef.current) return;
          scannedRef.current = true;
          onScan(decoded);
          scanner.stop().catch(() => {});
          setActive(false);
        },
        () => {}
      );
      setActive(true);
    } catch {
      onError?.("Could not access camera. Please allow camera permissions.");
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop().catch(() => {});
      setActive(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        id="qr-reader"
        className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/60"
      />
      <div className="flex gap-2">
        {!active ? (
          <button onClick={startScanner} className="btn-primary px-3 py-1.5 text-xs">
            Start Scanner
          </button>
        ) : (
          <button onClick={stopScanner} className="btn-ghost px-3 py-1.5 text-xs">
            Stop Scanner
          </button>
        )}
      </div>
    </div>
  );
}
