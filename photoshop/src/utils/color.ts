/**
 * Color utilities for RGB ↔ CIELAB conversion and channel operations
 */

export interface RGBColor {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface LABColor {
  l: number;
  a: number;
  b: number;
}

/**
 * Convert RGB to CIELAB color space
 * RGB values should be 0-255
 * Returns LAB values where L is 0-100, A and B are -128 to 127
 */
export function rgbToLab(rgb: RGBColor): LABColor {
  // First normalize RGB to 0-1
  let r = rgb.r / 255;
  let g = rgb.g / 255;
  let b = rgb.b / 255;

  // Apply gamma correction (sRGB to linear RGB)
  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

  // Convert to XYZ (using D65 illuminant)
  let x = r * 0.4124 + g * 0.3576 + b * 0.1805;
  let y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  let z = r * 0.0193 + g * 0.1192 + b * 0.9505;

  // Normalize by D65 reference white point
  x = x / 0.95047;
  y = y / 1.0;
  z = z / 1.08883;

  // Convert XYZ to LAB
  const delta = 6 / 29;
  const fx = x > Math.pow(delta, 3) ? Math.pow(x, 1 / 3) : x / (3 * delta * delta) + 4 / 29;
  const fy = y > Math.pow(delta, 3) ? Math.pow(y, 1 / 3) : y / (3 * delta * delta) + 4 / 29;
  const fz = z > Math.pow(delta, 3) ? Math.pow(z, 1 / 3) : z / (3 * delta * delta) + 4 / 29;

  const l = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bb = 200 * (fy - fz);

  return {
    l: Math.round(l * 100) / 100,
    a: Math.round(a * 100) / 100,
    b: Math.round(bb * 100) / 100,
  };
}

/**
 * Convert CIELAB to RGB
 */
export function labToRgb(lab: LABColor): RGBColor {
  let l = lab.l;
  let a = lab.a;
  let b = lab.b;

  // Convert LAB to XYZ
  const delta = 6 / 29;
  let fy = (l + 16) / 116;
  let fx = a / 500 + fy;
  let fz = fy - b / 200;

  const fx3 = fx * fx * fx;
  const fz3 = fz * fz * fz;

  let x = fx3 > Math.pow(delta, 3) ? fx3 : (fx - 4 / 29) * 3 * delta * delta;
  let y = l > 8 ? Math.pow((l + 16) / 116, 3) : l / (3 * delta * delta);
  let z = fz3 > Math.pow(delta, 3) ? fz3 : (fz - 4 / 29) * 3 * delta * delta;

  // Denormalize by D65 reference white point
  x = x * 0.95047;
  y = y * 1.0;
  z = z * 1.08883;

  // Convert XYZ to RGB
  let r = x * 3.2406 + y * -1.5372 + z * -0.4986;
  let g = x * -0.9689 + y * 1.8758 + z * 0.0415;
  let bb = x * 0.0557 + y * -0.204 + z * 1.057;

  // Apply inverse gamma correction (linear RGB to sRGB)
  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1 / 2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1 / 2.4) - 0.055 : 12.92 * g;
  bb = bb > 0.0031308 ? 1.055 * Math.pow(bb, 1 / 2.4) - 0.055 : 12.92 * bb;

  // Clamp to 0-255
  return {
    r: Math.max(0, Math.min(255, Math.round(r * 255))),
    g: Math.max(0, Math.min(255, Math.round(g * 255))),
    b: Math.max(0, Math.min(255, Math.round(bb * 255))),
  };
}

/**
 * Get color space type based on image data
 * 1 = grayscale, 2 = grayscale + alpha, 3 = RGB, 4 = RGBA
 */
export function getColorSpaceType(hasAlpha: boolean, colorDepth: number): 1 | 2 | 3 | 4 {
  if (colorDepth <= 8 || colorDepth === 7) {
    return hasAlpha ? 2 : 1;
  }
  return hasAlpha ? 4 : 3;
}

/**
 * Extract channel data from image
 */
export function extractChannel(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  channel: 'r' | 'g' | 'b' | 'a'
): Uint8ClampedArray {
  const channelIndex = { r: 0, g: 1, b: 2, a: 3 }[channel];
  const result = new Uint8ClampedArray(width * height * 4);

  for (let i = 0; i < imageData.length; i += 4) {
    const value = imageData[i + channelIndex];
    result[i] = value;
    result[i + 1] = value;
    result[i + 2] = value;
    result[i + 3] = 255;
  }

  return result;
}

/**
 * Create filtered image data based on active channels
 */
export function filterImageByChannels(
  imageData: Uint8ClampedArray,
  activeChannels: { r: boolean; g: boolean; b: boolean; a: boolean }
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(imageData);

  for (let i = 0; i < result.length; i += 4) {
    if (!activeChannels.r) result[i] = 0;
    if (!activeChannels.g) result[i + 1] = 0;
    if (!activeChannels.b) result[i + 2] = 0;
    if (!activeChannels.a) result[i + 3] = 0;
  }

  return result;
}
