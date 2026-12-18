"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Camera,
  QrCode,
  Upload,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Volume2,
  VolumeX,
  SwitchCamera,
  Keyboard,
  Barcode,
} from "lucide-react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

interface QrBarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
  title?: string;
  description?: string;
  continuous?: boolean;
}

export function QrBarcodeScannerModal({
  isOpen,
  onClose,
  onScan,
  title = "Scan QR Code / Barcode",
  description = "Product ka QR code ya barcode camera ke samne layein",
  continuous = false,
}: QrBarcodeScannerModalProps) {
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [mode, setMode] = useState<"camera" | "upload" | "manual">("camera");

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isStoppingRef = useRef(false);

  // Sound beep on success
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1400, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      }
    } catch {
      // AudioContext not allowed without prior user gesture, safe to ignore
    }
  };

  // Stop scanner safely
  const stopScanner = async () => {
    if (html5QrCodeRef.current && isScanning && !isStoppingRef.current) {
      isStoppingRef.current = true;
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn("Error stopping Html5Qrcode:", err);
      } finally {
        isStoppingRef.current = false;
        setIsScanning(false);
      }
    }
  };

  // Start scanner with selected camera or facingMode
  const startScanner = async (cameraId?: string) => {
    setErrorMsg(null);
    const targetElementId = "qr-code-scanner-reader";

    // Wait until DOM element is present
    const el = document.getElementById(targetElementId);
    if (!el) {
      setTimeout(() => startScanner(cameraId), 150);
      return;
    }

    try {
      await stopScanner();

      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(targetElementId, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.ITF,
          ],
          verbose: false,
        });
      }

      // Camera config
      const cameraConfig = cameraId
        ? { deviceId: { exact: cameraId } }
        : { facingMode: "environment" }; // back camera on mobile by default

      await html5QrCodeRef.current.start(
        cameraConfig,
        {
          fps: 15,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const qrEdge = Math.max(220, Math.floor(minEdge * 0.72));
            return { width: qrEdge, height: Math.floor(qrEdge * 0.75) };
          },
          aspectRatio: 1.333,
        },
        (decodedText) => {
          handleSuccessfulScan(decodedText);
        },
        () => {
          // ignore scan frame errors
        }
      );

      setIsScanning(true);
    } catch (err: unknown) {
      console.error("Camera startup error:", err);
      const msg =
        err instanceof Error
          ? err.message
          : "Camera shuru nahi ho saka. Permission check karein.";
      if (msg.includes("Permission") || msg.includes("NotAllowedError")) {
        setErrorMsg("Camera permission block hai. Browser settings mein camera allow karein.");
      } else if (msg.includes("NotFound") || msg.includes("DevicesNotFoundError")) {
        setErrorMsg("Koi camera/webcam nahi mila. Image upload ya manual code use karein.");
      } else {
        setErrorMsg(`Camera masla: ${msg}`);
      }
      setIsScanning(false);
    }
  };

  const handleSuccessfulScan = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;

    playBeep();
    setLastScannedCode(trimmed);

    if (continuous) {
      onScan(trimmed);
    } else {
      stopScanner().then(() => {
        onScan(trimmed);
        onClose();
      });
    }
  };

  // Detect available cameras on modal open
  useEffect(() => {
    if (isOpen && mode === "camera") {
      Html5Qrcode.getCameras()
        .then((devices) => {
          if (devices && devices.length > 0) {
            setCameras(devices);
            const preferred =
              devices.find((d) => d.label.toLowerCase().includes("back")) || devices[0];
            setSelectedCameraId(preferred.id);
            startScanner(preferred.id);
          } else {
            startScanner(); // try facingMode environment
          }
        })
        .catch(() => {
          startScanner(); // fallback
        });
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, mode]);

  // Handle camera switch
  const handleSwitchCamera = (newCameraId: string) => {
    setSelectedCameraId(newCameraId);
    startScanner(newCameraId);
  };

  // Handle Image File Upload Scan
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("qr-code-scanner-reader-hidden");
      }
      const decodedResult = await html5QrCodeRef.current.scanFile(file, false);
      handleSuccessfulScan(decodedResult);
    } catch (err) {
      setErrorMsg("Image mein se koi QR code ya Barcode nahi mila. Doosri tasweer try karein.");
    }
  };

  // Handle Manual Submit
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      handleSuccessfulScan(manualInput.trim());
      setManualInput("");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                {title}
              </h3>
              <p className="text-xs text-slate-400">{description}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? "Mute beep" : "Unmute beep"}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stopScanner();
                onClose();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Controls: Camera / Upload / Manual */}
        <div className="flex items-center bg-slate-100 p-1.5 border-b border-gray-200 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode("camera");
              startScanner(selectedCameraId);
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mode === "camera"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-gray-600 hover:bg-gray-200/70"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Live Camera
          </button>

          <button
            type="button"
            onClick={() => {
              stopScanner();
              setMode("upload");
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mode === "upload"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-gray-600 hover:bg-gray-200/70"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Image
          </button>

          <button
            type="button"
            onClick={() => {
              stopScanner();
              setMode("manual");
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mode === "manual"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-gray-600 hover:bg-gray-200/70"
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            Type Code
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold">Scan Masla: </span>
                {errorMsg}
              </div>
            </div>
          )}

          {/* MODE 1: Camera Scanner */}
          {mode === "camera" && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-slate-800 min-h-[280px] flex items-center justify-center">
                {/* Scanner container for html5-qrcode */}
                <div id="qr-code-scanner-reader" className="w-full" />

                {/* Scanning reticle overlay */}
                {isScanning && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="relative w-56 h-44 rounded-xl border-2 border-blue-400/80 shadow-[0_0_20px_rgba(59,130,246,0.35)]">
                      {/* Corner marks */}
                      <span className="absolute -top-1 -left-1 w-4 h-4 border-t-3 border-l-3 border-blue-500 rounded-tl" />
                      <span className="absolute -top-1 -right-1 w-4 h-4 border-t-3 border-r-3 border-blue-500 rounded-tr" />
                      <span className="absolute -bottom-1 -left-1 w-4 h-4 border-b-3 border-l-3 border-blue-500 rounded-bl" />
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 border-b-3 border-r-3 border-blue-500 rounded-br" />

                      {/* Animated Laser Scanning Line */}
                      <div className="absolute left-1 right-1 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_8px_red] animate-bounce" />
                    </div>
                  </div>
                )}

                {!isScanning && !errorMsg && (
                  <div className="text-center text-slate-400 p-6">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs font-semibold">Camera loading...</p>
                  </div>
                )}
              </div>

              {/* Camera selection dropdown if multiple cameras found */}
              {cameras.length > 1 && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600">
                    <SwitchCamera className="w-3.5 h-3.5 text-blue-600" />
                    <span>Camera select karein:</span>
                  </div>
                  <select
                    value={selectedCameraId}
                    onChange={(e) => handleSwitchCamera(e.target.value)}
                    className="bg-slate-50 border border-gray-300 rounded-lg px-2 py-1 text-xs text-gray-800 font-medium focus:outline-none focus:ring-1 focus:ring-blue-600 max-w-[200px] truncate"
                  >
                    {cameras.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label || `Camera ${c.id.slice(0, 4)}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* MODE 2: Upload File / Photo */}
          {mode === "upload" && (
            <div className="py-6 px-4 text-center border-2 border-dashed border-gray-300 rounded-2xl hover:border-blue-500 transition-colors bg-slate-50">
              <div id="qr-code-scanner-reader-hidden" className="hidden" />
              <Upload className="w-10 h-10 mx-auto text-blue-600 mb-2" />
              <h4 className="text-xs font-bold text-gray-900 mb-1">
                Upload Barcode ya QR Code Image
              </h4>
              <p className="text-[11px] text-gray-500 mb-4 max-w-xs mx-auto">
                Product box ya label ki photo upload karein. System barcode khud detect karega.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                Select Image File
              </button>
            </div>
          )}

          {/* MODE 3: Manual Input */}
          {mode === "manual" && (
            <form onSubmit={handleManualSubmit} className="space-y-3 py-2">
              <label className="block text-xs font-semibold text-gray-700">
                Barcode ya SKU Number Enter Karein:
              </label>
              <div className="relative">
                <Barcode className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. 8901234001 ya SE-INV-3200"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl pl-9 pr-3 py-2.5 text-xs text-gray-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Use This Code
              </button>
            </form>
          )}

          {/* Success Banner if code was scanned */}
          {lastScannedCode && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-800">
              <div className="flex items-center gap-2 truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Scanned: <strong className="font-mono">{lastScannedCode}</strong>
                </span>
              </div>
              {continuous && (
                <span className="text-[10px] bg-emerald-200/60 font-bold px-2 py-0.5 rounded-full">
                  Added
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 text-[11px]">
            <Barcode className="w-3.5 h-3.5 text-gray-400" />
            Supports QR, EAN-13, UPC, Code 128
          </span>
          <button
            type="button"
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
