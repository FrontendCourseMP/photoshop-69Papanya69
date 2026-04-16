import React, { useEffect, useRef } from "react";
import type { ImageData } from "../utils";
import "./Canvas.css";

interface CanvasProps {
  imageData: ImageData | null;
}

export const Canvas: React.FC<CanvasProps> = ({ imageData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!imageData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = imageData.width;
    canvas.height = imageData.height;

    const canvasImageData = ctx.createImageData(
      imageData.width,
      imageData.height
    );
    canvasImageData.data.set(imageData.data);
    ctx.putImageData(canvasImageData, 0, 0);
  }, [imageData]);

  return (
    <div className="canvas-container">
      {imageData ? (
        <canvas ref={canvasRef} className="image-canvas" />
      ) : (
        <div className="canvas-placeholder">
          <i className="fas fa-image"></i>
          <p>Load an image to display</p>
        </div>
      )}
    </div>
  );
};
