import React, { useRef } from "react";
import {
  decodeGB7,
  loadImageFromFile,
} from "../utils";
import type { ImageData } from "../utils";
import "./FileUpload.css";

interface FileUploadProps {
  onImageLoaded: (imageData: ImageData) => void;
  onError: (error: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onImageLoaded,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();

      if (ext === "gb7") {
        // Handle GB7 format
        const arrayBuffer = await file.arrayBuffer();
        const imageData = decodeGB7(arrayBuffer);
        onImageLoaded(imageData);
      } else if (["png", "jpg", "jpeg"].includes(ext || "")) {
        // Handle PNG/JPG formats
        const { imageData } = await loadImageFromFile(file);
        onImageLoaded(imageData);
      } else {
        onError(`Unsupported file format: ${ext}`);
      }
    } catch (err) {
      onError(
        `Error loading file: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="file-upload">
      <button
        className="upload-btn"
        onClick={() => fileInputRef.current?.click()}
      >
        <i className="fas fa-cloud-upload-alt"></i>
        <span>Open Image</span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        accept=".png,.jpg,.jpeg,.gb7"
        style={{ display: "none" }}
      />
    </div>
  );
};
