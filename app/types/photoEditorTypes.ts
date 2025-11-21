export type Photo = {
  id: string;
  src: string;
  width: number;
  height: number;
  x: number;
  y: number;
};

export type CanvasDesc = {
  width: number;
  height: number;
  photo?: Photo;
};