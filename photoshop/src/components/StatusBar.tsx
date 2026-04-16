import React from "react";
import type { ImageData } from "../utils";
import "./StatusBar.css";

interface StatusBarProps {
  imageData: ImageData | null;
}

export const StatusBar: React.FC<StatusBarProps> = ({ imageData }) => {
  return (
    <div className="status-bar">
      {imageData ? (
        <>
          <span className="status-item">
            Width: <strong>{imageData.width}px</strong>
          </span>
          <span className="status-separator">|</span>
          <span className="status-item">
            Height: <strong>{imageData.height}px</strong>
          </span>
          <span className="status-separator">|</span>
          <span className="status-item">
            Color Depth: <strong>{imageData.colorDepth}-bit</strong>
          </span>
          {imageData.hasMask && (
            <>
              <span className="status-separator">|</span>
              <span className="status-item">
                <strong>With Alpha Channel</strong>
              </span>
            </>
          )}
          <span className="status-separator">|</span>
          <span className="status-item">
            Size: <strong>{(imageData.width * imageData.height).toLocaleString()} px²</strong>
          </span>
        </>
      ) : (
        <span className="status-item">No image loaded</span>
      )}
    </div>
  );
};
