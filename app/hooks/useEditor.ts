import { useCallback, useMemo, useState } from "react";

export interface EditorState {
  scale: number;
  rotation: number;
  translateX: number;
  translateY: number;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 5;
const MOVE_STEP = 4;
const ROTATE_STEP = 90;

export default function useEditor() {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);

  // Zoom
  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.1, MAX_ZOOM));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.1, MIN_ZOOM));
  }, []);

  const setZoom = useCallback((value: number) => {
    setScale(Math.max(MIN_ZOOM, Math.min(value, MAX_ZOOM)));
  }, []);

  // Move
  const moveLeft = useCallback(() => {
    setTranslateX((prev) => prev - MOVE_STEP);
  }, []);

  const moveRight = useCallback(() => {
    setTranslateX((prev) => prev + MOVE_STEP);
  }, []);

  const moveUp = useCallback(() => {
    setTranslateY((prev) => prev - MOVE_STEP);
  }, []);

  const moveDown = useCallback(() => {
    setTranslateY((prev) => prev + MOVE_STEP);
  }, []);

  const setPosition = useCallback((x: number, y: number) => {
    setTranslateX(x);
    setTranslateY(y);
  }, []);

  // Rotation
  const rotateLeft = useCallback(() => {
    setRotation((prev) => prev - ROTATE_STEP);
  }, []);

  const rotateRight = useCallback(() => {
    setRotation((prev) => prev + ROTATE_STEP);
  }, []);

  // Reset
  const reset = useCallback(() => {
    setScale(1);
    setRotation(0);
    setTranslateX(0);
    setTranslateY(0);
  }, []);

  // Memoized transform style
  const transform = useMemo(
    () => [
      { translateX },
      { translateY },
      { scale },
      { rotate: `${rotation}deg` },
    ],
    [translateX, translateY, scale, rotation]
  );

  return {
    scale,
    rotation,
    translateX,
    translateY,

    transform,

    zoomIn,
    zoomOut,
    setZoom,

    moveLeft,
    moveRight,
    moveUp,
    moveDown,
    setPosition,

    rotateLeft,
    rotateRight,

    reset,
  };
}