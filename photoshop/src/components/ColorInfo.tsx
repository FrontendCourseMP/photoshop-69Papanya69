import React from 'react';
import { rgbToLab } from '../utils/color';
import type { RGBColor } from '../utils/color';
import './ColorInfo.css';

interface ColorInfoProps {
  color: RGBColor | null;
  x: number | null;
  y: number | null;
  visible: boolean;
  onClose: () => void;
}

export const ColorInfo: React.FC<ColorInfoProps> = ({
  color,
  x,
  y,
  visible,
  onClose,
}) => {
  if (!visible || !color || x === null || y === null) return null;

  const lab = rgbToLab(color);

  return (
    <div className="color-info-modal">
      <div className="color-info-content">
        <div className="color-info-header">
          <h2>Color Information</h2>
          <button className="close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="color-info-body">
          {/* Color Preview */}
          <div className="color-preview-section">
            <div
              className="color-swatch"
              style={{
                backgroundColor: `rgba(${color.r}, ${color.g}, ${color.b}, ${
                  (color.a ?? 255) / 255
                })`,
              }}
            ></div>
            <div className="color-hex">
              {`#${color.r.toString(16).padStart(2, '0')}${color.g
                .toString(16)
                .padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`.toUpperCase()}
            </div>
          </div>

          {/* Coordinates */}
          <div className="info-section">
            <h3>Coordinates</h3>
            <div className="info-row">
              <span className="label">X:</span>
              <span className="value">{x}</span>
            </div>
            <div className="info-row">
              <span className="label">Y:</span>
              <span className="value">{y}</span>
            </div>
          </div>

          {/* RGB Values */}
          <div className="info-section">
            <h3>RGB</h3>
            <div className="info-row">
              <span className="label">R:</span>
              <span className="value">{color.r}</span>
            </div>
            <div className="info-row">
              <span className="label">G:</span>
              <span className="value">{color.g}</span>
            </div>
            <div className="info-row">
              <span className="label">B:</span>
              <span className="value">{color.b}</span>
            </div>
            {color.a !== undefined && (
              <div className="info-row">
                <span className="label">A:</span>
                <span className="value">{color.a}</span>
              </div>
            )}
          </div>

          {/* LAB Values */}
          <div className="info-section">
            <h3>CIELAB</h3>
            <div className="info-row">
              <span className="label">L:</span>
              <span className="value">{lab.l}</span>
            </div>
            <div className="info-row">
              <span className="label">A:</span>
              <span className="value">{lab.a}</span>
            </div>
            <div className="info-row">
              <span className="label">B:</span>
              <span className="value">{lab.b}</span>
            </div>
          </div>
        </div>

        <div className="color-info-footer">
          <button className="copy-btn" onClick={() => {
            const hex = `#${color.r.toString(16).padStart(2, '0')}${color.g
              .toString(16)
              .padStart(2, '0')}${color.b.toString(16).padStart(2, '0')}`.toUpperCase();
            navigator.clipboard.writeText(hex);
          }}>
            <i className="fas fa-copy"></i> Copy Hex
          </button>
        </div>
      </div>
    </div>
  );
};
