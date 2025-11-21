import { useCallback, useEffect, useRef, useState } from "react";
import {
  inchesToPx,
  CANVAS_WIDTH_IN,
  CANVAS_HEIGHT_IN,
  uid,
  dataURLFromFile,
  pxToInches,
  clampPosition,
  round,
  downloadJSON,
  computeCoverScale,
} from "../utils/photoEditorUtils";
import { CanvasDesc, Photo } from "@/types/photoEditorTypes";

export const usePhotoCanvas = () => {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [renderedW, setRenderedW] = useState<number | null>(null);
  const [renderedH, setRenderedH] = useState<number | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );

  const dragging = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawToCanvas = useCallback(
    (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cw = inchesToPx(CANVAS_WIDTH_IN);
      const ch = inchesToPx(CANVAS_HEIGHT_IN);
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        inchesToPx(x),
        inchesToPx(y),
        inchesToPx(w),
        inchesToPx(h)
      );
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, cw, ch);
    },
    []
  );
  const handleImageFile = async (file: File) => {
    const dataUrl = await dataURLFromFile(file);
    const p: Photo = {
      id: uid(),
      src: dataUrl,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
    };
    setPhoto(p);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleImageFile(f);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!position) return;
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (
      !dragging.current ||
      !lastPos.current ||
      !renderedW ||
      !renderedH ||
      !position
    )
      return;
    const dx = pxToInches(e.clientX - lastPos.current.x);
    const dy = pxToInches(e.clientY - lastPos.current.y);
    lastPos.current = { x: e.clientX, y: e.clientY };
    const newPos = clampPosition(
      position.x + dx,
      position.y + dy,
      renderedW,
      renderedH,
      CANVAS_WIDTH_IN,
      CANVAS_HEIGHT_IN
    );
    setPosition(newPos);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    dragging.current = false;
    lastPos.current = null;
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const nudge = (dxPx: number, dyPx: number) => {
    if (!position || !renderedW || !renderedH) return;
    const dx = pxToInches(dxPx);
    const dy = pxToInches(dyPx);
    const newPos = clampPosition(
      position.x + dx,
      position.y + dy,
      renderedW,
      renderedH,
      CANVAS_WIDTH_IN,
      CANVAS_HEIGHT_IN
    );
    setPosition(newPos);
  };

  // Export JSON
  const exportJSON = () => {
    if (!photo || !renderedW || !renderedH || !position)
      return alert("No photo to export");
    const photoOut = {
      id: photo.id,
      src: photo.src,
      width: round(renderedW),
      height: round(renderedH),
      x: round(position.x),
      y: round(position.y),
    };
    const out: CanvasDesc = {
      width: CANVAS_WIDTH_IN,
      height: CANVAS_HEIGHT_IN,
      photo: photoOut,
    };
    downloadJSON({ canvas: out });
    localStorage.setItem("lastPrintDesc", JSON.stringify({ canvas: out }));
  };

  const importJSONFile = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text)?.canvas;
      if (!parsed || !parsed.photo) return alert("Invalid print description");
      const p = parsed.photo;
      const imported: Photo = {
        id: p.id,
        src: p.src,
        width: p.width,
        height: p.height,
        x: p.x,
        y: p.y,
      };
      setPhoto(imported);
      const img = new Image();
      img.src = p.src;
      img.onload = () => {
        imgRef.current = img;
        setRenderedW(p.width);
        setRenderedH(p.height);
        setPosition(
          clampPosition(
            p.x,
            p.y,
            p.width,
            p.height,
            CANVAS_WIDTH_IN,
            CANVAS_HEIGHT_IN
          )
        );
      };
    } catch {
      alert("Could not parse JSON");
    }
  };

  const onImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) importJSONFile(f);
  };

  // Load and compute initial size
  useEffect(() => {
    if (!photo) return;
    const img = new Image();
    img.src = photo.src;
    img.onload = () => {
      imgRef.current = img;
      const intrinsicW = pxToInches(img.naturalWidth);
      const intrinsicH = pxToInches(img.naturalHeight);
      const scale = computeCoverScale(
        intrinsicW,
        intrinsicH,
        CANVAS_WIDTH_IN,
        CANVAS_HEIGHT_IN
      );
      const rW = intrinsicW * scale;
      const rH = intrinsicH * scale;
      const x = CANVAS_WIDTH_IN - rW;
      const y = CANVAS_HEIGHT_IN - rH;
      const clamped = clampPosition(
        x,
        y,
        rW,
        rH,
        CANVAS_WIDTH_IN,
        CANVAS_HEIGHT_IN
      );
      setRenderedW(rW);
      setRenderedH(rH);
      setPosition(clamped);
      drawToCanvas(img, clamped.x, clamped.y, rW, rH);
    };
  }, [photo, drawToCanvas]);

  // Redraw on changes
  useEffect(() => {
    if (!imgRef.current || renderedW == null || renderedH == null || !position)
      return;
    drawToCanvas(imgRef.current, position.x, position.y, renderedW, renderedH);
  }, [renderedW, renderedH, position, drawToCanvas]);

  return {
    canvasRef,
    drawToCanvas,
    onImportChange,
    exportJSON,
    nudge,
    onPointerUp,
    onPointerMove,
    onPointerDown,
    onFileChange,
    importJSONFile,
  };
};
