import React, { useEffect, useRef } from 'react';
import type { ImageData } from '../utils';
import { extractChannel } from '../utils/color';
import './ChannelsPanel.css';

interface ChannelsPanelProps {
  imageData: ImageData | null;
  activeChannels: {
    r: boolean;
    g: boolean;
    b: boolean;
    a: boolean;
  };
  onChannelsChange: (channels: {
    r: boolean;
    g: boolean;
    b: boolean;
    a: boolean;
  }) => void;
}

export const ChannelsPanel: React.FC<ChannelsPanelProps> = ({
  imageData,
  activeChannels,
  onChannelsChange,
}) => {
  const canvasRefs = {
    r: useRef<HTMLCanvasElement>(null),
    g: useRef<HTMLCanvasElement>(null),
    b: useRef<HTMLCanvasElement>(null),
    a: useRef<HTMLCanvasElement>(null),
  };

  useEffect(() => {
    if (!imageData) return;

    // Determine if image is grayscale or RGB
    const isGrayscale = imageData.colorDepth <= 8 || imageData.colorDepth === 7;

    if (isGrayscale) {
      // For grayscale, show only luminance and optionally alpha
      drawChannelThumbnail(imageData, 'r', canvasRefs.r.current);
      if (imageData.hasMask) {
        drawChannelThumbnail(imageData, 'a', canvasRefs.a.current);
      }
    } else {
      // For RGB/RGBA, show R, G, B and optionally A
      drawChannelThumbnail(imageData, 'r', canvasRefs.r.current);
      drawChannelThumbnail(imageData, 'g', canvasRefs.g.current);
      drawChannelThumbnail(imageData, 'b', canvasRefs.b.current);
      if (imageData.hasMask) {
        drawChannelThumbnail(imageData, 'a', canvasRefs.a.current);
      }
    }
  }, [imageData]);

  const drawChannelThumbnail = (
    imgData: ImageData,
    channel: 'r' | 'g' | 'b' | 'a',
    canvas: HTMLCanvasElement | null
  ) => {
    if (!canvas) return;

    const thumbSize = 60;
    canvas.width = thumbSize;
    canvas.height = thumbSize;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Extract channel data
    const channelData = extractChannel(
      imgData.data,
      imgData.width,
      imgData.height,
      channel
    );

    // Resize to thumbnail
    const resizedData = resizeImageData(
      channelData,
      imgData.width,
      imgData.height,
      thumbSize,
      thumbSize
    );

    const canvasImageData = ctx.createImageData(thumbSize, thumbSize);
    canvasImageData.data.set(resizedData);
    ctx.putImageData(canvasImageData, 0, 0);
  };

  const resizeImageData = (
    data: Uint8ClampedArray,
    srcWidth: number,
    srcHeight: number,
    dstWidth: number,
    dstHeight: number
  ): Uint8ClampedArray => {
    const result = new Uint8ClampedArray(dstWidth * dstHeight * 4);
    const scaleX = srcWidth / dstWidth;
    const scaleY = srcHeight / dstHeight;

    for (let y = 0; y < dstHeight; y++) {
      for (let x = 0; x < dstWidth; x++) {
        const srcX = Math.floor(x * scaleX);
        const srcY = Math.floor(y * scaleY);
        const srcIdx = (srcY * srcWidth + srcX) * 4;
        const dstIdx = (y * dstWidth + x) * 4;

        result[dstIdx] = data[srcIdx];
        result[dstIdx + 1] = data[srcIdx + 1];
        result[dstIdx + 2] = data[srcIdx + 2];
        result[dstIdx + 3] = 255;
      }
    }

    return result;
  };

  const isGrayscale = imageData ? (imageData.colorDepth <= 8 || imageData.colorDepth === 7) : false;

  return (
    <div className="channels-panel">
      <div className="panel-header">
        <i className="fas fa-layer-group"></i>
        <h3>Channels</h3>
      </div>

      {!imageData ? (
        <div className="panel-empty">
          <i className="fas fa-image"></i>
          <p>No image</p>
        </div>
      ) : (
        <div className="channels-list">
          {/* Red or Luminance Channel */}
          <div className="channel-item">
            <label className="channel-checkbox">
              <input
                type="checkbox"
                checked={activeChannels.r}
                onChange={(e) =>
                  onChannelsChange({ ...activeChannels, r: e.target.checked })
                }
              />
              <span className="checkmark"></span>
            </label>
            <canvas
              ref={canvasRefs.r}
              className="channel-thumbnail"
              title={isGrayscale ? 'Luminance' : 'Red'}
            />
            <span className="channel-name">{isGrayscale ? 'L' : 'R'}</span>
          </div>

          {/* Green Channel (RGB only) */}
          {!isGrayscale && (
            <div className="channel-item">
              <label className="channel-checkbox">
                <input
                  type="checkbox"
                  checked={activeChannels.g}
                  onChange={(e) =>
                    onChannelsChange({ ...activeChannels, g: e.target.checked })
                  }
                />
                <span className="checkmark"></span>
              </label>
              <canvas
                ref={canvasRefs.g}
                className="channel-thumbnail"
                title="Green"
              />
              <span className="channel-name">G</span>
            </div>
          )}

          {/* Blue Channel (RGB only) */}
          {!isGrayscale && (
            <div className="channel-item">
              <label className="channel-checkbox">
                <input
                  type="checkbox"
                  checked={activeChannels.b}
                  onChange={(e) =>
                    onChannelsChange({ ...activeChannels, b: e.target.checked })
                  }
                />
                <span className="checkmark"></span>
              </label>
              <canvas
                ref={canvasRefs.b}
                className="channel-thumbnail"
                title="Blue"
              />
              <span className="channel-name">B</span>
            </div>
          )}

          {/* Alpha Channel */}
          {imageData.hasMask && (
            <div className="channel-item">
              <label className="channel-checkbox">
                <input
                  type="checkbox"
                  checked={activeChannels.a}
                  onChange={(e) =>
                    onChannelsChange({ ...activeChannels, a: e.target.checked })
                  }
                />
                <span className="checkmark"></span>
              </label>
              <canvas
                ref={canvasRefs.a}
                className="channel-thumbnail"
                title="Alpha"
              />
              <span className="channel-name">A</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
