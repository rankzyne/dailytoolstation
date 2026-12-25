/**
 * Browser-side fallback implementations for AI Background Removal and Inpainting.
 * Used automatically when the Python FastAPI AI service is not reachable
 * (e.g., on static hosting like Hostinger or when the local AI server is stopped).
 */

export function shouldTryAiService(): boolean {
  if (typeof window === 'undefined') return false;
  if (process.env.NEXT_PUBLIC_AI_SERVICE_URL) return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export function getAiServiceUrl(): string {
  return process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://127.0.0.1:8000';
}

/**
 * Browser-side background removal using border-sampled color clustering,
 * edge-preserving flood fill, and alpha feathering.
 */
export async function removeBackgroundInBrowser(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image.'));
      el.src = url;
    });

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas context unavailable.');

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Sample border pixels to find dominant background colors
    const samples: Array<[number, number, number]> = [];
    const stepX = Math.max(1, Math.floor(w / 40));
    const stepY = Math.max(1, Math.floor(h / 40));
    for (let x = 0; x < w; x += stepX) {
      const top = x * 4;
      const bot = ((h - 1) * w + x) * 4;
      samples.push([data[top], data[top + 1], data[top + 2]]);
      samples.push([data[bot], data[bot + 1], data[bot + 2]]);
    }
    for (let y = 0; y < h; y += stepY) {
      const left = (y * w) * 4;
      const right = (y * w + (w - 1)) * 4;
      samples.push([data[left], data[left + 1], data[left + 2]]);
      samples.push([data[right], data[right + 1], data[right + 2]]);
    }

    // Compute median-like average background color
    let avgR = 0, avgG = 0, avgB = 0;
    for (const [r, g, b] of samples) {
      avgR += r;
      avgG += g;
      avgB += b;
    }
    avgR /= samples.length;
    avgG /= samples.length;
    avgB /= samples.length;

    const colorDist = (idx: number, r: number, g: number, b: number) => {
      const dr = data[idx] - r;
      const dg = data[idx + 1] - g;
      const db = data[idx + 2] - b;
      return Math.sqrt(dr * dr + dg * dg + db * db);
    };

    // BFS flood-fill from all 4 borders
    const total = w * h;
    const visited = new Uint8Array(total);
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const pushIfBg = (x: number, y: number, refR: number, refG: number, refB: number, tol: number) => {
      const pos = y * w + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      if (colorDist(idx, refR, refG, refB) <= tol || colorDist(idx, avgR, avgG, avgB) <= tol) {
        visited[pos] = 1;
        bgMask[pos] = 1;
        queue[tail++] = pos;
      }
    };

    const initTol = 46;
    for (let x = 0; x < w; x++) {
      pushIfBg(x, 0, avgR, avgG, avgB, initTol);
      pushIfBg(x, h - 1, avgR, avgG, avgB, initTol);
    }
    for (let y = 0; y < h; y++) {
      pushIfBg(0, y, avgR, avgG, avgB, initTol);
      pushIfBg(w - 1, y, avgR, avgG, avgB, initTol);
    }

    const localTol = 34;
    while (head < tail) {
      const pos = queue[head++];
      const x = pos % w;
      const y = (pos - x) / w;
      const idx = pos * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];

      if (x > 0) pushIfBg(x - 1, y, r, g, b, localTol);
      if (x < w - 1) pushIfBg(x + 1, y, r, g, b, localTol);
      if (y > 0) pushIfBg(x, y - 1, r, g, b, localTol);
      if (y < h - 1) pushIfBg(x, y + 1, r, g, b, localTol);
    }

    // Apply alpha with 1px edge feathering
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const pos = y * w + x;
        if (bgMask[pos]) {
          data[pos * 4 + 3] = 0;
        } else {
          let bgNeighbors = 0;
          if (x > 0 && bgMask[pos - 1]) bgNeighbors++;
          if (x < w - 1 && bgMask[pos + 1]) bgNeighbors++;
          if (y > 0 && bgMask[pos - w]) bgNeighbors++;
          if (y < h - 1 && bgMask[pos + w]) bgNeighbors++;
          if (bgNeighbors > 0) {
            data[pos * 4 + 3] = Math.round(data[pos * 4 + 3] * (1 - bgNeighbors * 0.18));
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG.'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Browser-side iterative diffusion inpainting on workCanvas using binMaskCanvas
 * (white = pixels to inpaint).
 */
export function inpaintInBrowser(
  workCanvas: HTMLCanvasElement,
  binMaskCanvas: HTMLCanvasElement
): void {
  const w = workCanvas.width;
  const h = workCanvas.height;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  const mCtx = binMaskCanvas.getContext('2d', { willReadFrequently: true });
  if (!wCtx || !mCtx) return;

  const imgData = wCtx.getImageData(0, 0, w, h);
  const maskData = mCtx.getImageData(0, 0, w, h).data;
  const data = imgData.data;

  const maskedPixels: number[] = [];
  const isMasked = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (maskData[i * 4] > 128) {
      isMasked[i] = 1;
      maskedPixels.push(i);
    }
  }
  if (maskedPixels.length === 0) return;

  // Multi-pass inward onion-peel + diffusion smoothing
  const remaining = new Uint8Array(isMasked);
  let remainingCount = maskedPixels.length;
  let safety = 0;

  while (remainingCount > 0 && safety < 400) {
    safety++;
    const toFill: Array<{ pos: number; r: number; g: number; b: number }> = [];

    for (let i = 0; i < maskedPixels.length; i++) {
      const pos = maskedPixels[i];
      if (!remaining[pos]) continue;

      const x = pos % w;
      const y = (pos - x) / w;
      let rSum = 0, gSum = 0, bSum = 0, count = 0;

      const dirs = [
        x > 0 ? pos - 1 : -1,
        x < w - 1 ? pos + 1 : -1,
        y > 0 ? pos - w : -1,
        y < h - 1 ? pos + w : -1,
        x > 0 && y > 0 ? pos - w - 1 : -1,
        x < w - 1 && y > 0 ? pos - w + 1 : -1,
        x > 0 && y < h - 1 ? pos + w - 1 : -1,
        x < w - 1 && y < h - 1 ? pos + w + 1 : -1,
      ];

      for (const n of dirs) {
        if (n >= 0 && !remaining[n]) {
          const nIdx = n * 4;
          rSum += data[nIdx];
          gSum += data[nIdx + 1];
          bSum += data[nIdx + 2];
          count++;
        }
      }

      if (count > 0) {
        toFill.push({
          pos,
          r: Math.round(rSum / count),
          g: Math.round(gSum / count),
          b: Math.round(bSum / count),
        });
      }
    }

    if (toFill.length === 0) break;
    for (const item of toFill) {
      const idx = item.pos * 4;
      data[idx] = item.r;
      data[idx + 1] = item.g;
      data[idx + 2] = item.b;
      data[idx + 3] = 255;
      remaining[item.pos] = 0;
      remainingCount--;
    }
  }

  // Smooth the inpainted region with 6 Jacobi diffusion passes
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < maskedPixels.length; i++) {
      const pos = maskedPixels[i];
      const x = pos % w;
      const y = (pos - x) / w;
      if (x <= 0 || x >= w - 1 || y <= 0 || y >= h - 1) continue;
      const idx = pos * 4;
      const l = (pos - 1) * 4;
      const r = (pos + 1) * 4;
      const t = (pos - w) * 4;
      const b = (pos + w) * 4;
      data[idx] = (data[l] + data[r] + data[t] + data[b]) >> 2;
      data[idx + 1] = (data[l + 1] + data[r + 1] + data[t + 1] + data[b + 1]) >> 2;
      data[idx + 2] = (data[l + 2] + data[r + 2] + data[t + 2] + data[b + 2]) >> 2;
    }
  }

  wCtx.putImageData(imgData, 0, 0);
}
