/** Web Mercator tile maths for the small Hurghada map (no map library needed for nine tiles). */
export const HURGHADA = { lat: 27.21, lng: 33.84, zoom: 14, span: 3 } as const;

/** Fractional tile coordinates of a point (standard slippy-map formula). */
export function tilePoint(lat: number, lng: number, zoom: number) {
  const n = 2 ** zoom;
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  };
}

/** Top-left tile of a span×span grid centred on the given point. */
export function gridOrigin(view: { lat: number; lng: number; zoom: number; span: number }) {
  const c = tilePoint(view.lat, view.lng, view.zoom);
  return { x: Math.floor(c.x) - (view.span - 1) / 2, y: Math.floor(c.y) - (view.span - 1) / 2 };
}

/** Position of a point inside the grid in percent, or null when it lies outside the map. */
export function pinPosition(
  lat: number,
  lng: number,
  view: { lat: number; lng: number; zoom: number; span: number } = HURGHADA,
) {
  const o = gridOrigin(view);
  const p = tilePoint(lat, lng, view.zoom);
  const left = ((p.x - o.x) / view.span) * 100;
  const top = ((p.y - o.y) / view.span) * 100;
  return left < 0 || left > 100 || top < 0 || top > 100 ? null : { left, top };
}
