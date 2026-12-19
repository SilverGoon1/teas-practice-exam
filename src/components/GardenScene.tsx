import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export const GARDEN_MAP_SRC = "/garden-path-map.webp";

export const LEVEL_SPOTS: Record<1 | 2 | 3 | 4 | 5, { x: number; y: number; label: "left" | "right" }> = {
  1: { x: 39.6, y: 88.8, label: "right" },
  2: { x: 63.6, y: 72.8, label: "left" },
  3: { x: 50.0, y: 55.0, label: "right" },
  4: { x: 40.4, y: 37.0, label: "right" },
  5: { x: 45.2, y: 15.4, label: "right" },
};

const IMG_W = 1792;
const IMG_H = 1008;
const PATH_LEFT = 0.36;
const PATH_RIGHT = 0.68;
const PATH_TOP = 0.05;
const PATH_BOTTOM = 0.96;

export type GardenMapBox = { left: number; top: number; width: number; height: number };
export type SafeArea = { top: number; bottom: number; left: number; right: number };

const NODE_TOP = 0.154;
const NODE_BOTTOM = 0.888;
const NODE_LEFT = 0.396;
const NODE_RIGHT = 0.636;

export function layoutGardenMap(viewW: number, viewH: number, safe?: SafeArea): GardenMapBox {
  const area = safe ?? { top: 0, bottom: viewH, left: 0, right: viewW };
  const safeW = Math.max(1, area.right - area.left);
  const safeH = Math.max(1, area.bottom - area.top);
  const nodePadY = 36;
  const nodePadX = Math.min(28, Math.max(16, safeW * 0.04));
  const topPad = nodePadY + 16;
  const coverScale = Math.max(viewW / IMG_W, viewH / IMG_H);
  const pathScale = Math.min(
    (viewW - 12) / ((PATH_RIGHT - PATH_LEFT) * IMG_W),
    (viewH - 12) / ((PATH_BOTTOM - PATH_TOP) * IMG_H),
  );
  const nodeScale = Math.min(
    (safeW - nodePadX * 2) / ((NODE_RIGHT - NODE_LEFT) * IMG_W),
    (safeH - nodePadY * 2) / ((NODE_BOTTOM - NODE_TOP) * IMG_H),
  );
  const coverW = IMG_W * coverScale;
  const cropX = Math.max(0, (coverW - viewW) / 2);
  const pathVisibleAtCover = cropX <= PATH_LEFT * coverW - 4 && cropX <= (1 - PATH_RIGHT) * coverW - 4;
  let scale = pathVisibleAtCover ? coverScale : Math.min(coverScale, pathScale, nodeScale);
  const band = (NODE_BOTTOM - NODE_TOP) * IMG_H;
  if (band * scale + topPad + nodePadY > safeH) scale = (safeH - topPad - nodePadY) / band;
  const width = IMG_W * scale;
  const height = IMG_H * scale;
  let left = (viewW - width) / 2;
  let top = (viewH - height) / 2;

  const pathLeftPx = left + PATH_LEFT * width;
  const pathRightPx = left + PATH_RIGHT * width;
  if (pathLeftPx < 6) left += 6 - pathLeftPx;
  if (pathRightPx > viewW - 6) left -= pathRightPx - (viewW - 6);

  let nodeTop = top + NODE_TOP * height;
  let nodeBottom = top + NODE_BOTTOM * height;
  if (nodeTop < area.top + topPad) top += area.top + topPad - nodeTop;
  nodeBottom = top + NODE_BOTTOM * height;
  if (nodeBottom > area.bottom - nodePadY) top -= nodeBottom - (area.bottom - nodePadY);
  nodeTop = top + NODE_TOP * height;
  if (nodeTop < area.top + topPad) top += area.top + topPad - nodeTop;
  return { left, top, width, height };
}

export function GardenScene({ children }: { children?: ReactNode }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<GardenMapBox>({ left: 0, top: 0, width: 0, height: 0 });

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const measure = () => {
      const rect = scene.getBoundingClientRect();
      const shell = scene.parentElement;
      const meter = shell?.querySelector(".path-meter")?.getBoundingClientRect();
      const dock = shell?.querySelector(".start-dock")?.getBoundingClientRect();
      const safe = {
        top: (meter?.bottom ?? rect.top + 72) - rect.top + 8,
        bottom: (dock?.top ?? rect.bottom) - rect.top - 8,
        left: 8,
        right: rect.width - 8,
      };
      setBox(layoutGardenMap(rect.width, rect.height, safe));
    };
    measure();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(scene);
    if (scene.parentElement) ro?.observe(scene.parentElement);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className="garden-scene" data-testid="trail-scene" ref={sceneRef} aria-hidden={children ? undefined : true}>
      <img className="garden-backdrop" src={GARDEN_MAP_SRC} alt="" />
      <div className="garden-scrim" />
      <div
        className="garden-map"
        data-testid="garden-map"
        style={
          box.width > 0
            ? { left: box.left, top: box.top, width: box.width, height: box.height, right: "auto", bottom: "auto" }
            : undefined
        }
      >
        <img className="garden-map-img" src={GARDEN_MAP_SRC} alt="" />
        {children}
      </div>
    </div>
  );
}
