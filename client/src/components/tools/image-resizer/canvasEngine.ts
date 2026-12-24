import type { EditState } from './types';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeOutputDimensions(
  srcW: number,
  srcH: number,
  state: EditState
): { outW: number; outH: number; sw: number; sh: number; sx: number; sy: number } {
  const sx = Math.max(0, Math.round(state.crop.x * srcW));
  const sy = Math.max(0, Math.round(state.crop.y * srcH));
  const sw = Math.max(1, Math.round(state.crop.width * srcW));
  const sh = Math.max(1, Math.round(state.crop.height * srcH));

  let reqW = Math.max(1, Math.min(10000, Math.round(state.width)));
  let reqH = Math.max(1, Math.min(10000, Math.round(state.height)));

  if (state.preventUpscale) {
    reqW = Math.min(reqW, sw);
    reqH = Math.min(reqH, sh);
  }

  let outW = reqW;
  let outH = reqH;

  if (state.resizeMode === 'fit') {
    const ratio = Math.min(reqW / sw, reqH / sh);
    outW = Math.max(1, Math.round(sw * ratio));
    outH = Math.max(1, Math.round(sh * ratio));
  }

  return { outW, outH, sw, sh, sx, sy };
}

export function renderEditedCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  state: EditState,
  maxPreviewDim?: number,
  targetCanvas?: HTMLCanvasElement | null,
  origDims?: { w: number; h: number }
): HTMLCanvasElement {
  const srcW = origDims?.w ?? (source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width);
  const srcH = origDims?.h ?? (source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height);

  const { outW: fullOutW, outH: fullOutH, sw, sh, sx, sy } = computeOutputDimensions(srcW, srcH, state);

  let outW = fullOutW;
  let outH = fullOutH;

  let scale = 1;
  if (maxPreviewDim && Math.max(outW, outH) > maxPreviewDim) {
    scale = maxPreviewDim / Math.max(outW, outH);
    outW = Math.max(1, Math.round(outW * scale));
    outH = Math.max(1, Math.round(outH * scale));
  }

  const pad = Math.round(state.canvasPadding * scale);
  const canvasW = outW + pad * 2;
  const canvasH = outH + pad * 2;

  const canvas = targetCanvas ?? document.createElement('canvas');
  if (canvas.width !== canvasW) canvas.width = canvasW;
  if (canvas.height !== canvasH) canvas.height = canvasH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, canvasW, canvasH);

  // Background fill
  if (state.format === 'image/jpeg' && state.canvasBg === 'transparent') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);
  } else if (state.canvasBg !== 'transparent') {
    ctx.fillStyle = state.canvasBg;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  ctx.save();
  if (state.cornerRadius > 0) {
    const r = Math.min(Math.round(state.cornerRadius * scale), Math.min(canvasW, canvasH) / 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, canvasW, canvasH, r);
    ctx.clip();
  }

  // Filters
  const filters: string[] = [];
  if (state.brightness !== 100) filters.push(`brightness(${state.brightness}%)`);
  if (state.contrast !== 100) filters.push(`contrast(${state.contrast}%)`);
  if (state.saturation !== 100) filters.push(`saturate(${state.saturation}%)`);
  if (state.blur > 0) filters.push(`blur(${(state.blur * scale).toFixed(1)}px)`);
  if (state.grayscale > 0) filters.push(`grayscale(${state.grayscale}%)`);
  if (state.sepia > 0) filters.push(`sepia(${state.sepia}%)`);
  if (state.hue !== 0) filters.push(`hue-rotate(${state.hue}deg)`);
  ctx.filter = filters.length > 0 ? filters.join(' ') : 'none';

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Map normalized crop to actual source buffer dimensions (in case source is downscaled preview)
  const bufW = source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const bufH = source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  const bufSx = Math.max(0, Math.round(state.crop.x * bufW));
  const bufSy = Math.max(0, Math.round(state.crop.y * bufH));
  const bufSw = Math.max(1, Math.round(state.crop.width * bufW));
  const bufSh = Math.max(1, Math.round(state.crop.height * bufH));

  let drawW = outW;
  let drawH = outH;
  if (state.resizeMode === 'pad') {
    const ratio = Math.min(outW / sw, outH / sh);
    drawW = Math.round(sw * ratio);
    drawH = Math.round(sh * ratio);
  } else if (state.resizeMode === 'fill') {
    const ratio = Math.max(outW / sw, outH / sh);
    drawW = Math.round(sw * ratio);
    drawH = Math.round(sh * ratio);
  }

  if (state.resizeMode === 'fill') {
    ctx.beginPath();
    ctx.rect(pad, pad, outW, outH);
    ctx.clip();
  }

  ctx.translate(canvasW / 2, canvasH / 2);
  if (state.rotation !== 0) {
    ctx.rotate((state.rotation * Math.PI) / 180);
  }
  ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
  ctx.drawImage(source, bufSx, bufSy, bufSw, bufSh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  // Watermark
  if (state.watermarkText.trim()) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, state.watermarkOpacity));
    ctx.fillStyle = state.watermarkColor;
    const fontSize = Math.max(10, Math.round(state.watermarkSize * scale));
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (state.watermarkRepeat) {
      const stepX = Math.max(140, fontSize * 6);
      const stepY = Math.max(90, fontSize * 3.5);
      for (let y = -canvasH; y < canvasH * 2; y += stepY) {
        for (let x = -canvasW; x < canvasW * 2; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((state.watermarkRotation * Math.PI) / 180);
          ctx.fillText(state.watermarkText, 0, 0);
          ctx.restore();
        }
      }
    } else {
      ctx.translate(canvasW / 2, canvasH / 2);
      ctx.rotate((state.watermarkRotation * Math.PI) / 180);
      ctx.fillText(state.watermarkText, 0, 0);
    }
    ctx.restore();
  }

  return canvas;
}

export function exportImageBlob(
  image: HTMLImageElement,
  state: EditState
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = renderEditedCanvas(image, state);
    canvas.toBlob(
      (blob) => resolve(blob),
      state.format,
      state.format === 'image/png' ? undefined : state.quality
    );
  });
}
