import React from "react";
import Controls from "../controls";
import { usePhotoCanvas } from "../../hooks/usePhotoCanvas";

const PhotoEditor: React.FC = () => {
  const {
    canvasRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    nudge,
    onFileChange,
    onImportChange,
    exportJSON,
    importJSONFile,
  } = usePhotoCanvas();

  return (
    <div>
      <h2>Canvas Print Editor — 15" × 10"</h2>
      <p>
        Upload an image, drag to position (or use the buttons). Export creates a
        JSON with measurements in inches.
      </p>

      <div style={{ display: "flex" }}>
        <Controls
          exportJSON={exportJSON}
          importJSONFile={importJSONFile}
          nudge={nudge}
          onImportChange={onImportChange}
          onFileChange={onFileChange}
        />
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      </div>
    </div>
  );
};

export default PhotoEditor;
