import { expect, test } from "vitest";
import { gridOrigin, HURGHADA, pinPosition, tilePoint } from "./tiles";

test("tilePoint matches the known slippy-map tile of Greenwich at zoom 1", () => {
  const p = tilePoint(0, 0, 1);
  expect(p.x).toBeCloseTo(1);
  expect(p.y).toBeCloseTo(1);
});

test("the map centre lands in the middle tile and far points are dropped", () => {
  const o = gridOrigin(HURGHADA);
  const c = tilePoint(HURGHADA.lat, HURGHADA.lng, HURGHADA.zoom);
  expect(Math.floor(c.x) - o.x).toBe(1);
  const pin = pinPosition(HURGHADA.lat, HURGHADA.lng);
  expect(pin && pin.left > 33 && pin.left < 67 && pin.top > 33 && pin.top < 67).toBe(true);
  expect(pinPosition(50.08, 14.43)).toBeNull();
});
