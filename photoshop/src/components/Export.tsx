import React from "react";
import { encodeGB7 } from "../utils";
import type { ImageData } from "../utils";
import "./Export.css";

interface ExportProps {
  imageData: ImageData | null;
}

export const Export: React.FC<ExportProps> = ({ imageData }) => {
  const downloadImage = (format: "png" | "jpg" | "gb7") => {
    if (!imageData) return;

    const canvas = document.createElement("canvas");
    canvas.width = imageData.width;
    canvas.height = imageData.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const canvasImageData = ctx.createImageData(
      imageData.width,
      imageData.height
    );
    canvasImageData.data.set(imageData.data);
    ctx.putImageData(canvasImageData, 0, 0);

    if (format === "gb7") {
      // Export as GB7
      const gb7Data = encodeGB7(imageData);
      const blob = new Blob([gb7Data as BlobPart], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `image.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // Export as PNG/JPG
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `image.${format}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        },
        `image/${format}`,
        format === "jpg" ? 0.95 : undefined
      );
    }
  };

  return (
    <div className="export-panel">
      <button
        className="export-btn"
        onClick={() => downloadImage("png")}
        disabled={!imageData}
      >
        <i className="fas fa-file-image"></i>
        <span>PNG</span>
      </button>
      <button
        className="export-btn"
        onClick={() => downloadImage("jpg")}
        disabled={!imageData}
      >
        <i className="fas fa-file-image"></i>
        <span>JPG</span>
      </button>
      <button
        className="export-btn"
        onClick={() => downloadImage("gb7")}
        disabled={!imageData}
      >
        <i className="fas fa-save"></i>
        <span>GB7</span>
      </button>
    </div>
  );
};
