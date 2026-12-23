"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";

interface ImageUploaderProps {
  value: string;
  onChange: (dataUrl: string) => void;
  label?: string;
  hint?: string;
  aspectClass?: string;
  maxWidth?: number;
}

/**
 * 輕量前端壓縮上傳元件：
 * 支援手機直接拍照或從相簿挑圖，自動縮放與 JPEG 壓縮（約 60KB~150KB），
 * 免除使用者設定複雜雲端儲存桶，立即穩定儲存與顯示。
 */
export function ImageUploader({
  value,
  onChange,
  label = "上傳照片（支援手機拍照）",
  hint = "建議上傳清晰毛孩或現場照，系統將自動壓縮加速載入",
  aspectClass = "h-44",
  maxWidth = 960,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("請選擇圖片檔案（JPG / PNG / WebP）");
      return;
    }

    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file, maxWidth, 0.78);
      onChange(compressed);
    } catch {
      setError("圖片處理失敗，請換一張照片試試");
    } finally {
      setCompressing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-stone-800">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            移除照片
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div
          onClick={() => inputRef.current?.click()}
          className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden border-2 border-stone-900 bg-stone-100 cursor-pointer group`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="已上傳照片預覽"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-stone-950/65 text-white text-xs font-bold py-1.5 text-center opacity-90 group-hover:opacity-100">
            點擊更換照片
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={compressing}
          className={`w-full ${aspectClass} rounded-2xl border-2 border-dashed border-stone-400 bg-[#FAF6F0] hover:bg-amber-50 hover:border-amber-500 transition flex flex-col items-center justify-center gap-1.5 text-stone-700 cursor-pointer`}
        >
          {compressing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
              <span className="text-xs font-bold">壓縮優化照片中…</span>
            </>
          ) : (
            <>
              <div className="w-11 h-11 rounded-2xl bg-amber-200 border-2 border-stone-900 flex items-center justify-center shadow-[0_3px_0_0_#1c1917]">
                <Camera className="w-5 h-5 text-stone-950" />
              </div>
              <span className="text-sm font-black text-stone-900 mt-1">
                點擊拍照或從相簿選擇照片
              </span>
              <span className="text-[11px] font-medium text-stone-500 px-4 text-center">
                {hint}
              </span>
            </>
          )}
        </button>
      )}

      {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
    </div>
  );
}

function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image load failed"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("no canvas"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL("image/jpeg", quality);
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
