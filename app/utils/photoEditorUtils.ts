export const EXPORT_PRECISION = 3;
export const CANVAS_WIDTH_IN = 15;
export const CANVAS_HEIGHT_IN = 10;
export const RENDER_SCALE = 10;

export const pxToInches = (px: number, scale = RENDER_SCALE) =>  px / scale;

export const inchesToPx = (inches: number, scale = RENDER_SCALE) => inches * scale;

export const uid = () =>  Math.random().toString(36).slice(2, 9);

export const computeCoverScale = (
  imageW: number,
  imageH: number,
  canvasW: number,
  canvasH: number
) => Math.max(canvasW / imageW, canvasH / imageH);


export const clampPosition = (
  x: number,
  y: number,
  renderedW: number,
  renderedH: number,
  canvasW: number,
  canvasH: number
) => {
  const clampedX = Math.max(Math.min(x, 0), canvasW - renderedW);
  const clampedY = Math.max(Math.min(y, 0), canvasH - renderedH);
  return { x: clampedX, y: clampedY };
}

export const round = (n: number, p = EXPORT_PRECISION) => {
  const mul = 10 ** p;
  return Math.round(n * mul) / mul;
}

export const downloadJSON = (obj: unknown, filename = "print-description.json") => {
  const blob = new Blob([JSON.stringify(obj, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const dataURLFromFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}