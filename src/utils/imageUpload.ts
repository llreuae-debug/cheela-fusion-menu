/**
 * Client-side image compression helper for Admin Studio uploads.
 * Resizes uploaded device/camera photos and encodes to WebP (with JPEG fallback)
 * so custom real dish photos stay crisp while fitting cleanly in localStorage.
 */

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  byteSize: number;
  mimeType: string;
}

export function compressImageFile(
  file: File,
  maxDimension = 960,
  quality = 0.84
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Image is too large. Please pick a photo under 15 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w <= 0 || h <= 0) {
          reject(new Error('Invalid image dimensions.'));
          return;
        }

        if (w > maxDimension || h > maxDimension) {
          const scale = maxDimension / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression is unavailable in this browser.'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        let mimeType = 'image/webp';
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          mimeType = 'image/jpeg';
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const base64Part = dataUrl.split(',')[1] || '';
        const byteSize = Math.round((base64Part.length * 3) / 4);

        resolve({ dataUrl, width: w, height: h, byteSize, mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
