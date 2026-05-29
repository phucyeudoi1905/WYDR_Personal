"use client";

import { useState, useRef } from "react";
import { Camera, ImagePlus, X, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/providers";
import { compressImage, formatFileSize } from "@/lib/image-compression";

type ImageUploadProps = {
  name: string;
  existingUrl?: string | null;
};

export function ImageUpload({ name, existingUrl }: ImageUploadProps) {
  const { t } = useLanguage();
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);
  const [removed, setRemoved] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  // Store the compressed file in a DataTransfer to set on the input
  const compressedFileRef = useRef<File | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setRemoved(false);
    setCompressing(true);
    setCompressionInfo(null);

    try {
      const originalSize = file.size;
      const compressed = await compressImage(file);
      compressedFileRef.current = compressed;

      // Show compression info if file was actually compressed
      if (compressed.size < originalSize) {
        setCompressionInfo(
          `${formatFileSize(originalSize)} → ${formatFileSize(compressed.size)}`
        );
      }

      // Update the file input with the compressed file
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(compressed);
      e.target.files = dataTransfer.files;

      // Generate preview
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(compressed);
    } catch {
      // Fallback: use original file for preview
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    } finally {
      setCompressing(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setRemoved(true);
    setCompressionInfo(null);
    compressedFileRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      {removed && <input type="hidden" name="remove_image" value="1" />}

      {compressing ? (
        /* Compression loading state */
        <div className="chamfer flex items-center gap-2 border border-accent-tertiary/40 bg-muted/20 px-4 py-3">
          <Loader2 size={16} className="animate-spin text-accent-tertiary" />
          <span className="text-[10px] uppercase tracking-wider text-accent-tertiary">
            {t("compressingImage")}
          </span>
        </div>
      ) : preview ? (
        /* Square image preview */
        <div className="relative group">
          <div className="chamfer relative aspect-square w-24 overflow-hidden border border-accent-tertiary/40">
            <img
              src={preview}
              alt={t("imagePreview")}
              className="h-full w-full object-cover"
            />
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white text-[10px] opacity-0 group-hover:opacity-100 transition"
            title={t("removeImage")}
          >
            <X size={12} />
          </button>
          {compressionInfo && (
            <p className="mt-1 text-[10px] text-accent-tertiary">
              ✓ {compressionInfo}
            </p>
          )}
        </div>
      ) : (
        /* Upload buttons */
        <div className="flex gap-2">
          {/* Choose from library */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="chamfer flex items-center gap-1.5 border border-dashed border-accent-tertiary/50 px-3 py-2 text-[10px] uppercase tracking-wider text-accent-tertiary transition hover:border-accent-tertiary hover:bg-accent-tertiary/10"
          >
            <ImagePlus size={14} />
            {t("chooseFile")}
          </button>

          {/* Camera capture (shows on mobile) */}
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="chamfer flex items-center gap-1.5 border border-dashed border-accent-secondary/50 px-3 py-2 text-[10px] uppercase tracking-wider text-accent-secondary transition hover:border-accent-secondary hover:bg-accent-secondary/10"
          >
            <Camera size={14} />
            {t("takePhoto")}
          </button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        name={name}
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        name={name}
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
