import { usePhotoCanvas } from "@/hooks/usePhotoCanvas";
import { Photo } from "@/types/photoEditorTypes";
import {
  CANVAS_HEIGHT_IN,
  CANVAS_WIDTH_IN,
  dataURLFromFile,
  downloadJSON,
  round,
  uid,
} from "@/utils/photoEditorUtils";
import React from "react";

interface Props {
  nudge: (dxPx: number, dyPx: number) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImportChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  exportJSON: () => void;
  importJSONFile: (file: File) => Promise<void>;
}

const Controls: React.FC<Props> = (props) => {
  const { nudge, onFileChange, onImportChange, exportJSON, importJSONFile } =
    props;

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <label>
          Upload image:{" "}
          <input type="file" accept="image/*" onChange={onFileChange} />
        </label>
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>
          Import JSON:{" "}
          <input
            type="file"
            accept="application/json"
            onChange={onImportChange}
          />
        </label>
      </div>
      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <button type="button" onClick={() => nudge(-10, 0)}>
          Left
        </button>
        <button type="button" onClick={() => nudge(10, 0)}>
          Right
        </button>
        <button type="button" onClick={() => nudge(0, -10)}>
          Up
        </button>
        <button type="button" onClick={() => nudge(0, 10)}>
          Down
        </button>
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={exportJSON}>
          Export JSON
        </button>
        <button
          type="button"
          onClick={() => {
            const stored = localStorage.getItem("lastPrintDesc");
            if (!stored)
              return alert("No saved print description in localStorage");
            const blob = new Blob([stored], { type: "application/json" });
            const file = new File([blob], "lastPrintDesc.json", {
              type: "application/json",
            });
            importJSONFile(file);
          }}
          style={{ marginLeft: 8 }}
        >
          Load from localStorage
        </button>
      </div>
    </div>
  );
};

export default Controls;
