import React, { useEffect, useRef } from "react";
import type { ImageData } from "../utils";
import { filterImageByChannels } from "../utils/color";
import type { ToolType } from "./Toolbar";
import "./Canvas.css";

interface CanvasProps {
  imageData: ImageData | null;
  activeChannels?: {
    r: boolean;
    g: boolean;
    b: boolean;
    a: boolean;
  };
  activeTool?: ToolType;
  onPixelClick?: (x: number, y: number, color: { r: number; g: number; b: number; a?: number }) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  imageData,
  activeChannels = { r: true, g: true, b: true, a: true },
  activeTool = "pointer",
  onPixelClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!imageData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = imageData.width;
    canvas.height = imageData.height;

    // Filter image data based on active channels
    const filteredData = filterImageByChannels(imageData.data, activeChannels);

    const canvasImageData = ctx.createImageData(
      imageData.width,
      imageData.height
    );
    canvasImageData.data.set(filteredData);
    ctx.putImageData(canvasImageData, 0, 0);
  }, [imageData, activeChannels]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTool !== "colorpicker" || !imageData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));

    // Clamp to image bounds
    if (x < 0 || x >= imageData.width || y < 0 || y >= imageData.height) return;

    // Get pixel data
    const pixelIndex = (y * imageData.width + x) * 4;
    const color = {
      r: imageData.data[pixelIndex],
      g: imageData.data[pixelIndex + 1],
      b: imageData.data[pixelIndex + 2],
      a: imageData.data[pixelIndex + 3],
    };

    onPixelClick?.(x, y, color);
  };

  return (
    <div className="canvas-container">
      {imageData ? (
        <canvas
          ref={canvasRef}
          className={`image-canvas ${activeTool === "colorpicker" ? "colorpicker-active" : ""}`}
          onClick={handleCanvasClick}
          style={{
            cursor: activeTool === "colorpicker" ? "crosshair" : "default",
          }}
        />
      ) : (
        <div className="canvas-placeholder">
          <i className="fas fa-image"></i>
          <p>Load an image to display</p>
        </div>
      )}
    </div>
  );
};
