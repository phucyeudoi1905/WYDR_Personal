import imageCompression from "browser-image-compression";

/** Maximum file size after compression (in MB) */
const MAX_SIZE_MB = 0.5; // 500KB

/** Maximum image dimension (width or height) */
const MAX_DIMENSION = 1920;

/**
 * Compress an image file to under 500KB client-side.
 * Returns the compressed File, or the original if it's already small enough.
 */
export async function compressImage(file: File): Promise<File> {
  // Skip compression if already under the limit
  if (file.size <= MAX_SIZE_MB * 1024 * 1024) {
    return file;
  }

  const options = {
    maxSizeMB: MAX_SIZE_MB,
    maxWidthOrHeight: MAX_DIMENSION,
    useWebWorker: true,
    fileType: file.type as string | undefined,
    // Preserve original filename
    initialQuality: 0.8,
  };

  try {
    const compressedBlob = await imageCompression(file, options);

    // Convert Blob back to File to preserve the name
    const compressedFile = new File([compressedBlob], file.name, {
      type: compressedBlob.type,
      lastModified: Date.now(),
    });

    console.log(
      `[ImageCompression] ${file.name}: ${(file.size / 1024).toFixed(0)}KB → ${(compressedFile.size / 1024).toFixed(0)}KB`
    );

    return compressedFile;
  } catch (error) {
    console.error("[ImageCompression] Compression failed, using original:", error);
    return file;
  }
}

/**
 * Check whether a file exceeds the size limit.
 */
export function isFileTooLarge(file: File): boolean {
  return file.size > MAX_SIZE_MB * 1024 * 1024;
}

/**
 * Get human-readable file size.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}
