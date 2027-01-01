import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gridGeometry, gridLinePositions } from '../../shared/grid';
import type { GridSettings, SceneBackground } from '../../shared/types';
import {
  frameScreenRect,
  type SceneCamera,
} from '../lib/sceneCamera';

interface SceneMapCanvasProps {
  background: SceneBackground;
  aspect: number;
  camera: SceneCamera;
  frameWidth: number;
  frameHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  grid: GridSettings | null;
  showGrid: boolean;
  faint?: boolean;
  onImageAspectChange?: (aspect: number) => void;
  className?: string;
}

export function SceneMapCanvas({
  background,
  aspect,
  camera,
  frameWidth,
  frameHeight,
  viewportWidth,
  viewportHeight,
  grid,
  showGrid,
  faint = false,
  onImageAspectChange,
  className,
}: SceneMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const aspectCallback = useRef(onImageAspectChange);
  const backgroundKey =
    background.type === 'upload' ? background.url : background.preset;

  useEffect(() => {
    aspectCallback.current = onImageAspectChange;
  }, [onImageAspectChange]);

  useEffect(() => {
    if (background.type !== 'upload') {
      setImage(null);
      return;
    }

    let cancelled = false;
    const nextImage = new Image();
    nextImage.decoding = 'async';
    nextImage.onload = () => {
      if (cancelled) return;
      setImage(nextImage);
      if (nextImage.naturalWidth > 0 && nextImage.naturalHeight > 0) {
        aspectCallback.current?.(nextImage.naturalWidth / nextImage.naturalHeight);
      }
    };
    nextImage.onerror = () => {
      if (!cancelled) setImage(null);
    };
    nextImage.src = background.url;

    return () => {
      cancelled = true;
    };
    // Only reload when the background URL/preset changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgroundKey]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || viewportWidth <= 0 || viewportHeight <= 0) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const pixelWidth = Math.max(1, Math.round(viewportWidth * dpr));
    const pixelHeight = Math.max(1, Math.round(viewportHeight * dpr));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, viewportWidth, viewportHeight);

    const rect = frameScreenRect(
      camera,
      frameWidth,
      frameHeight,
      viewportWidth,
      viewportHeight,
    );
    const visibleLeft = Math.max(0, rect.left);
    const visibleTop = Math.max(0, rect.top);
    const visibleRight = Math.min(viewportWidth, rect.left + rect.width);
    const visibleBottom = Math.min(viewportHeight, rect.top + rect.height);
    const hasVisibleFrame =
      rect.width > 0 &&
      rect.height > 0 &&
      visibleRight > visibleLeft &&
      visibleBottom > visibleTop;

    if (background.type === 'upload') {
      context.fillStyle = '#05080c';
      context.fillRect(0, 0, viewportWidth, viewportHeight);

      if (image && hasVisibleFrame) {
        const scaleX = image.naturalWidth / rect.width;
        const scaleY = image.naturalHeight / rect.height;
        const sourceX = (visibleLeft - rect.left) * scaleX;
        const sourceY = (visibleTop - rect.top) * scaleY;
        const sourceWidth = (visibleRight - visibleLeft) * scaleX;
        const sourceHeight = (visibleBottom - visibleTop) * scaleY;
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        context.drawImage(
          image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          visibleLeft,
          visibleTop,
          visibleRight - visibleLeft,
          visibleBottom - visibleTop,
        );
      }
    }

    if (showGrid && grid && hasVisibleFrame) {
      const geometry = gridGeometry(grid, aspect);
      if (geometry) {
        const lines = gridLinePositions(geometry);
        context.save();
        context.beginPath();
        context.rect(
          visibleLeft,
          visibleTop,
          visibleRight - visibleLeft,
          visibleBottom - visibleTop,
        );
        context.clip();
        context.strokeStyle = faint
          ? 'rgba(255, 255, 255, 0.18)'
          : 'rgba(255, 255, 255, 0.42)';
        context.lineWidth = 1;
        context.beginPath();
        for (const xPercent of lines.vertical) {
          const x = rect.left + (xPercent / 100) * rect.width;
          if (x < 0 || x > viewportWidth) continue;
          context.moveTo(x, Math.max(0, rect.top));
          context.lineTo(x, Math.min(viewportHeight, rect.top + rect.height));
        }
        for (const yPercent of lines.horizontal) {
          const y = rect.top + (yPercent / 100) * rect.height;
          if (y < 0 || y > viewportHeight) continue;
          context.moveTo(Math.max(0, rect.left), y);
          context.lineTo(Math.min(viewportWidth, rect.left + rect.width), y);
        }
        context.stroke();
        context.restore();
      }
    }
  }, [
    aspect,
    background.type,
    backgroundKey,
    camera.scale,
    camera.x,
    camera.y,
    faint,
    frameHeight,
    frameWidth,
    grid,
    image,
    showGrid,
    viewportHeight,
    viewportWidth,
  ]);

  const rect = frameScreenRect(
    camera,
    frameWidth,
    frameHeight,
    viewportWidth,
    viewportHeight,
  );

  return (
    <>
      {background.type === 'preset' ? (
        <div
          className={[
            'scene-map-preset',
            `preset-${background.preset}`,
            className ?? '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          }}
          aria-hidden="true"
        />
      ) : null}
      <canvas
        ref={canvasRef}
        className="scene-map-canvas"
        aria-hidden="true"
      />
    </>
  );
}
