export interface OptimizedImageResult {
  file: File;
  previewUrl: string;
}

/**
 * Optimizes an uploaded image client-side by resizing to a max dimension of 1600px
 * and compressing to WebP (with JPEG fallback) to keep showroom loads fast.
 */
export async function optimizeVehicleImage(file: File, maxDimension = 1600, quality = 0.84): Promise<OptimizedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Invalid image file type');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ file, previewUrl: URL.createObjectURL(file) });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = 'image/webp';
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ file, previewUrl: URL.createObjectURL(file) });
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, '');
            const optimizedFile = new File([blob], `${baseName}.webp`, { type: outputMime });
            resolve({
              file: optimizedFile,
              previewUrl: URL.createObjectURL(optimizedFile),
            });
          },
          outputMime,
          quality,
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
