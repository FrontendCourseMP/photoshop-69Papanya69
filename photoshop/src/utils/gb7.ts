/**
 * GB7 Image Format - GrayBit-7 Encoder/Decoder
 * 7-bit grayscale format with optional 8th bit for mask
 */

export interface ImageData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  colorDepth: number;
  hasMask: boolean;
}

export interface GB7Header {
  version: number;
  hasAlpha: boolean;
  width: number;
  height: number;
}

// GB7 Signature bytes
const GB7_SIGNATURE = [0x47, 0x42, 0x37, 0x1d]; // "GB7" + control char

/**
 * Decode GB7 file format to ImageData
 */
export function decodeGB7(buffer: ArrayBuffer): ImageData {
  const view = new DataView(buffer);
  let offset = 0;

  // Check signature
  const sig = [
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3),
  ];
  offset += 4;

  if (
    sig[0] !== GB7_SIGNATURE[0] ||
    sig[1] !== GB7_SIGNATURE[1] ||
    sig[2] !== GB7_SIGNATURE[2] ||
    sig[3] !== GB7_SIGNATURE[3]
  ) {
    throw new Error("Invalid GB7 signature");
  }

  // Read header
  const version = view.getUint8(offset);
  offset += 1;

  if (version !== 0x01) {
    throw new Error(`Unsupported GB7 version: ${version}`);
  }

  const flags = view.getUint8(offset);
  offset += 1;

  const hasMask = (flags & 0x01) !== 0;

  const width = view.getUint16(offset);
  offset += 2;

  const height = view.getUint16(offset);
  offset += 2;

  const reserved = view.getUint16(offset);
  offset += 2;

  // Read pixel data
  const pixelCount = width * height;
  const imageData = new Uint8ClampedArray(pixelCount * 4); // RGBA

  for (let i = 0; i < pixelCount; i++) {
    const pixelByte = view.getUint8(offset + i);

    // Extract 7-bit grayscale value
    const grayValue = pixelByte & 0x7f;
    // Scale from 0-127 to 0-255
    const scaledGray = Math.round((grayValue / 127) * 255);

    // Extract mask bit (MSB)
    const maskBit = (pixelByte & 0x80) >> 7;
    const alpha = hasMask ? (maskBit ? 255 : 0) : 255;

    // Set RGBA
    imageData[i * 4] = scaledGray; // R
    imageData[i * 4 + 1] = scaledGray; // G
    imageData[i * 4 + 2] = scaledGray; // B
    imageData[i * 4 + 3] = alpha; // A
  }

  return {
    width,
    height,
    data: imageData,
    colorDepth: hasMask ? 8 : 7,
    hasMask,
  };
}

/**
 * Encode ImageData to GB7 file format
 */
export function encodeGB7(imageData: ImageData): Uint8Array {
  const headerSize = 12;
  const pixelCount = imageData.width * imageData.height;
  const dataSize = headerSize + pixelCount;

  const buffer = new Uint8Array(dataSize);
  const view = new DataView(buffer.buffer);

  let offset = 0;

  // Write signature
  buffer[offset++] = GB7_SIGNATURE[0];
  buffer[offset++] = GB7_SIGNATURE[1];
  buffer[offset++] = GB7_SIGNATURE[2];
  buffer[offset++] = GB7_SIGNATURE[3];

  // Write version
  view.setUint8(offset, 0x01);
  offset += 1;

  // Write flags
  const flags = imageData.hasMask ? 0x01 : 0x00;
  view.setUint8(offset, flags);
  offset += 1;

  // Write width (big-endian)
  view.setUint16(offset, imageData.width, false);
  offset += 2;

  // Write height (big-endian)
  view.setUint16(offset, imageData.height, false);
  offset += 2;

  // Write reserved
  view.setUint16(offset, 0x0000, false);
  offset += 2;

  // Write pixel data
  for (let i = 0; i < pixelCount; i++) {
    const rgbaIdx = i * 4;
    const gray = imageData.data[rgbaIdx]; // Use R channel for grayscale
    // Scale from 0-255 to 0-127
    const scaledGray = Math.round((gray / 255) * 127);

    let pixelByte = scaledGray & 0x7f;

    if (imageData.hasMask) {
      const alpha = imageData.data[rgbaIdx + 3];
      const maskBit = alpha > 127 ? 1 : 0;
      pixelByte |= maskBit << 7;
    }

    buffer[offset++] = pixelByte;
  }

  return buffer;
}

/**
 * Load image from PNG/JPG and convert to ImageData
 */
export async function loadImageFromFile(
  file: File
): Promise<{ canvas: HTMLCanvasElement; imageData: ImageData }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0);
        const canvasImageData = ctx.getImageData(0, 0, img.width, img.height);

        // Convert to grayscale
        const grayData = new Uint8ClampedArray(canvasImageData.data.length);
        for (let i = 0; i < canvasImageData.data.length; i += 4) {
          const r = canvasImageData.data[i];
          const g = canvasImageData.data[i + 1];
          const b = canvasImageData.data[i + 2];
          const a = canvasImageData.data[i + 3];

          // Convert RGB to grayscale using luminance formula
          const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

          grayData[i] = gray;
          grayData[i + 1] = gray;
          grayData[i + 2] = gray;
          grayData[i + 3] = a;
        }

        const imageData: ImageData = {
          width: img.width,
          height: img.height,
          data: grayData,
          colorDepth: 8,
          hasMask: false,
        };

        resolve({ canvas, imageData });
      };

      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
