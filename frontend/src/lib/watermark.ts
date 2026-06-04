import logoUrl from '@/assets/ikverse-logo.svg';
import { jsPDF } from 'jspdf';

/**
 * Loads an image (data URL or remote URL) and returns a downloadable PNG
 * blob URL with the ikverse.ai logo stamped on the bottom-right corner.
 * Uses a lossless PNG canvas at full source resolution.
 */
export async function applyIkverseWatermark(imageSrc: string): Promise<{
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}> {
  const [img, logo] = await Promise.all([loadImage(imageSrc), loadImage(logoUrl)]);

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  // Highest quality drawing settings
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(img, 0, 0, width, height);

  // Logo sized as ~14% of image width, with proportional margin
  const logoW = Math.max(120, Math.round(width * 0.14));
  const aspect = (logo.naturalHeight || logo.height) / (logo.naturalWidth || logo.width);
  const logoH = Math.round(logoW * aspect);
  const margin = Math.round(width * 0.025);
  const x = width - logoW - margin;
  const y = height - logoH - margin;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = Math.max(6, Math.round(logoW * 0.05));
  ctx.shadowOffsetY = 2;
  ctx.globalAlpha = 0.95;
  ctx.drawImage(logo, x, y, logoW, logoH);
  ctx.restore();

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode watermarked image'))), 'image/png');
  });
  const dataUrl = canvas.toDataURL('image/png');

  return { blob, dataUrl, width, height };
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  let objectUrl: string | null = null;
  let finalSrc = src;

  try {
    const shouldBlobLoad = /^https?:\/\//i.test(src) || src.startsWith('/') || src.startsWith('./');
    if (shouldBlobLoad) {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      objectUrl = URL.createObjectURL(blob);
      finalSrc = objectUrl;
    }
  } catch (err) {
    console.warn('Watermark: blob fetch failed, falling back to direct image src', err);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(finalSrc)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = async () => {
      try {
        if ('decode' in img) {
          await img.decode();
        }
      } catch {
        /* ignore decode errors */
      }
      if (objectUrl) setTimeout(() => URL.revokeObjectURL(objectUrl!), 5000);
      resolve(img);
    };
    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to load image for watermarking: ${src.slice(0, 120)}`));
    };
    img.src = finalSrc;
  });
}

/**
 * Builds a high-fidelity PDF that embeds the watermarked render as a
 * lossless PNG at the image's native pixel size — no down-sampling,
 * no JPEG recompression — and triggers a download.
 */
export async function downloadWatermarkedPdf(imageSrc: string, baseFilename: string) {
  const { dataUrl, width, height } = await applyIkverseWatermark(imageSrc);

  // Match PDF page size 1:1 to the image pixels (1pt = 1px) so the
  // embedded PNG is preserved at full resolution with no scaling artefacts.
  const orientation: 'p' | 'l' = width >= height ? 'l' : 'p';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [width, height],
    compress: false,
    hotfixes: ['px_scaling'],
  });

  // 'NONE' = no extra image compression on top of the source PNG.
  pdf.addImage(dataUrl, 'PNG', 0, 0, width, height, undefined, 'NONE');
  pdf.save(`${baseFilename}.pdf`);
}
