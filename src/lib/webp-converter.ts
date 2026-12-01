export interface WebpConversionOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface ConvertedWebpImage {
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
  originalSize: number;
  size: number;
}

const SUPPORTED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

export function isSupportedImageFile(file: File): boolean {
  return SUPPORTED_IMAGE_TYPES.has(file.type.toLowerCase());
}

async function loadImageSource(file: File): Promise<LoadedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);

      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall through to the HTMLImageElement strategy.
    }
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("Unable to decode the selected image."));
      element.src = objectUrl;
    });

    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

export function toWebpFileName(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${base || "image"}.webp`;
}

/**
 * Compresses an uploaded PNG/JPG/JPEG (or WebP) image and converts it to a
 * WebP blob entirely in the browser. Runs asynchronously so the UI stays
 * responsive while large images are decoded and re-encoded.
 */
export async function convertToWebp(
  file: File,
  options: WebpConversionOptions = {},
): Promise<ConvertedWebpImage> {
  if (!isSupportedImageFile(file)) {
    throw new Error("Only PNG, JPG, JPEG, or WebP images are supported.");
  }

  const { quality = 0.82, maxWidth = 1920, maxHeight = 1920 } = options;
  const loaded = await loadImageSource(file);

  try {
    const scale = Math.min(
      1,
      maxWidth / Math.max(loaded.width, 1),
      maxHeight / Math.max(loaded.height, 1),
    );
    const width = Math.max(1, Math.round(loaded.width * scale));
    const height = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to prepare the image canvas.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(loaded.source, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", quality);
    });

    if (!blob) {
      throw new Error("This browser could not encode the image to WebP.");
    }

    return {
      blob,
      fileName: toWebpFileName(file.name),
      width,
      height,
      originalSize: file.size,
      size: blob.size,
    };
  } finally {
    loaded.release();
  }
}

export async function convertFilesToWebp(
  files: File[],
  options: WebpConversionOptions = {},
): Promise<ConvertedWebpImage[]> {
  const results: ConvertedWebpImage[] = [];

  for (const file of files) {
    results.push(await convertToWebp(file, options));
  }

  return results;
}
