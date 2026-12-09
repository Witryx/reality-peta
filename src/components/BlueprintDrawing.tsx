import type { CSSProperties, ReactNode } from "react";
import type { PlanDecor, PlanRoom } from "@/data/floorplan";

/** Výřez výkresu: nad půdorysem je řetězec kót, vlevo vstup, pod ním rohové razítko. */
export const PLAN_VIEW = { x: -44, y: -44, w: 764, h: 508 };
const DOOR = 34;

/** Dveře: otvor ve zdi, křídlo a oblouk otevírání – jako na stavebním výkresu. */
function Door({ x, y, wall, flip, open }: PlanDecor["doors"][number]) {
  return (
    <g
      transform={`translate(${x} ${y})${wall === "v" ? " rotate(90)" : ""}${flip ? " scale(1 -1)" : ""}`}
    >
      <rect className="bp-gap" x={0} y={-6} width={open ? DOOR * 2 : DOOR} height={12} />
      {open ? (
        // Průchod bez křídla: jen naznačený práh.
        <line className="bp-hair bp-sill" x1={0} y1={0} x2={DOOR * 2} y2={0} />
      ) : (
        <>
          <line className="bp-thin bp-door-leaf" x1={0} y1={0} x2={0} y2={-DOOR} />
          <path
            className="bp-hair bp-door-arc"
            pathLength={1}
            d={`M0 ${-DOOR}A${DOOR} ${DOOR} 0 0 1 ${DOOR} 0`}
          />
        </>
      )}
    </g>
  );
}

/** Okno v obvodové zdi: přerušená zeď a tři tenké linky. */
function Window({ x, y, len, wall }: PlanDecor["windows"][number]) {
  return (
    <g transform={`translate(${x} ${y})${wall === "v" ? " rotate(90)" : ""}`}>
      <rect className="bp-gap" x={0} y={-6} width={len} height={12} />
      {[-3.5, 0, 3.5].map((offset) => (
        <line key={offset} className="bp-hair" x1={0} y1={offset} x2={len} y2={offset} />
      ))}
    </g>
  );
}

/** Vana s umyvadlem. Souřadnice od levého horního rohu místnosti. */
const bath = (w: number, h: number) => {
  const len = Math.min(w - 24, 100);
  return (
    <>
      <rect x={12} y={h - 46} width={len} height={36} rx={8} />
      <rect x={17} y={h - 41} width={len - 10} height={26} rx={6} />
      <circle cx={26} cy={h - 28} r={2} />
      <rect x={w - 28} y={46} width={20} height={28} rx={3} />
      <circle cx={w - 18} cy={60} r={6} />
    </>
  );
};
/** Záchod: nádržka u zdi a mísa. */
const toilet = (cx: number, h: number) => (
  <>
    <rect x={cx - 12} y={h - 18} width={24} height={10} rx={2} />
    <ellipse cx={cx} cy={h - 33} rx={10} ry={14} />
    <ellipse cx={cx} cy={h - 34} rx={6} ry={9} />
  </>
);
const fixtures: Record<
  PlanDecor["extras"][number]["fixture"],
  (w: number, h: number) => ReactNode
> = {
  bath,
  wc: (w, h) => toilet(w / 2, h),
  bathwc: (w, h) => (
    <>
      {bath(w, h)}
      {toilet(w - 34, h)}
    </>
  ),
};

/** Zařízení místností tenkou linkou. Souřadnice jsou od levého horního rohu místnosti. */
const furniture: Record<NonNullable<PlanRoom["furniture"]>, (w: number, h: number) => ReactNode> = {
  // Předsíň: šatní skříň s ramínky podél horní zdi.
  hall: (w) => (
    <>
      <rect x={w - 165} y={6} width={85} height={17} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={w - 153 + i * 15} y1={9} x2={w - 147 + i * 15} y2={20} />
      ))}
    </>
  ),
  // Psací stůl s židlí, lampou a notebookem.
  desk: (w) => (
    <>
      <rect x={w - 104} y={52} width={84} height={36} />
      <circle cx={w - 62} cy={108} r={11} />
      <circle cx={w - 34} cy={64} r={5} />
      <rect x={w - 96} y={60} width={30} height={20} />
    </>
  ),
  // Ložnice: dvoulůžko čelem k pravé zdi, dva noční stolky.
  bed: (w) => (
    <>
      <rect x={w - 106} y={50} width={92} height={68} rx={3} />
      <rect x={w - 38} y={55} width={18} height={27} rx={4} />
      <rect x={w - 38} y={86} width={18} height={27} rx={4} />
      <line x1={w - 76} y1={50} x2={w - 76} y2={118} />
      <rect x={w - 30} y={32} width={16} height={14} />
      <rect x={w - 30} y={122} width={16} height={14} />
    </>
  ),
  // Komora: regály podél pravé zdi.
  storage: (w, h) => (
    <>
      <rect x={w - 26} y={40} width={16} height={h - 52} />
      {Array.from({ length: Math.floor((h - 52) / 20) }, (_, i) => (
        <line key={i} x1={w - 26} y1={60 + i * 20} x2={w - 10} y2={60 + i * 20} />
      ))}
    </>
  ),
  // Kuchyně: linka s dřezem a varnou deskou podél pravé zdi, lednice, jídelní stůl.
  kitchen: (w) => (
    <>
      <rect x={w - 30} y={34} width={20} height={96} />
      <rect x={w - 27} y={40} width={14} height={22} rx={2} />
      <circle cx={w - 20} cy={51} r={2} />
      {[0, 1].map((i) => (
        <g key={i}>
          <circle cx={w - 24} cy={76 + i * 12} r={3} />
          <circle cx={w - 16} cy={76 + i * 12} r={2.5} />
        </g>
      ))}
      <rect x={w - 30} y={104} width={20} height={26} />
      <line x1={w - 30} y1={117} x2={w - 10} y2={117} />
      <circle cx={52} cy={84} r={15} />
      {[
        [0, -24],
        [-24, 0],
        [24, 0],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={52 + (dx ?? 0)} cy={84 + (dy ?? 0)} r={6} />
      ))}
    </>
  ),
  // Obývací pokoj: sedačka pod oknem, konferenční stolek, křeslo, koberec a televizní stolek.
  living: (w) => (
    <>
      <rect x={w - 150} y={62} width={104} height={112} rx={2} strokeDasharray="3 3" />
      <rect x={w - 54} y={66} width={40} height={104} rx={4} />
      <line x1={w - 26} y1={66} x2={w - 26} y2={170} />
      <line x1={w - 54} y1={118} x2={w - 26} y2={118} />
      <rect x={w - 116} y={98} width={38} height={40} rx={3} />
      <circle cx={w - 98} cy={72} r={13} />
      <rect x={10} y={104} width={12} height={60} />
    </>
  ),
  // Balkon: stůl se čtyřmi židlemi.
  terrace: (w) => (
    <>
      <circle cx={w / 2} cy={84} r={17} />
      {[
        [0, -28],
        [0, 28],
        [-28, 0],
        [28, 0],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={w / 2 + (dx ?? 0)} cy={84 + (dy ?? 0)} r={7} />
      ))}
    </>
  ),
  // Komora s měřidly: rozvaděč, elektroměr a vodoměr.
  meter: (w) => (
    <>
      <rect x={w - 120} y={40} width={90} height={34} />
      <circle cx={w - 98} cy={57} r={9} />
      <circle cx={w - 70} cy={57} r={9} />
      <path d={`M${w - 50} 48v18M${w - 42} 48v18`} />
    </>
  ),
};

/**
 * Samotný výkres (dekorativní, pro čtečky skrytý): výplně místností, zařízení, příčky,
 * obvodová zeď, dveře, okna, kóty a razítko. Popisky a ovládání jsou HTML tlačítka nad ním.
 */
export function BlueprintDrawing({
  rooms,
  decor,
  title,
  hot,
}: {
  rooms: PlanRoom[];
  decor: PlanDecor;
  title: string;
  /** Místnost pod kurzorem: její zařízení se zvýrazní. */
  hot?: string | null;
}) {
  const ticks = [...new Set(rooms.filter((r) => r.y === 20).flatMap((r) => [r.x, r.x + r.w]))].sort(
    (a, b) => a - b,
  );
  const entry = decor.entry;
  return (
    <svg
      viewBox={`${PLAN_VIEW.x} ${PLAN_VIEW.y} ${PLAN_VIEW.w} ${PLAN_VIEW.h}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id="bp-hatch"
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line className="bp-hair" x1="0" y1="0" x2="0" y2="9" />
        </pattern>
      </defs>
      {rooms.map((room, index) => (
        <g
          key={room.id}
          data-hot={hot === room.id || undefined}
          style={{ "--i": index } as CSSProperties}
        >
          <rect
            className="bp-fill"
            x={room.x}
            y={room.y}
            width={room.w}
            height={room.h}
            fill={room.outdoor ? "url(#bp-hatch)" : undefined}
            data-outdoor={room.outdoor || undefined}
          />
          {room.furniture && (
            <g className="bp-furniture" transform={`translate(${room.x} ${room.y})`}>
              {furniture[room.furniture](room.w, room.h)}
            </g>
          )}
          <rect
            className="bp-draw bp-line"
            pathLength={1}
            x={room.x}
            y={room.y}
            width={room.w}
            height={room.h}
            data-outdoor={room.outdoor || undefined}
          />
        </g>
      ))}
      {/* Koupelna a WC: bez vlastní služby, ale bez nich by to nebyl byt. */}
      {decor.extras.map((extra, index) => (
        <g key={extra.label} style={{ "--i": rooms.length + index } as CSSProperties}>
          <rect
            className="bp-fill bp-tiles"
            x={extra.x}
            y={extra.y}
            width={extra.w}
            height={extra.h}
          />
          <g className="bp-furniture" transform={`translate(${extra.x} ${extra.y})`}>
            {fixtures[extra.fixture](extra.w, extra.h)}
          </g>
          <rect
            className="bp-draw bp-line"
            pathLength={1}
            x={extra.x}
            y={extra.y}
            width={extra.w}
            height={extra.h}
          />
          <text className="bp-extra-label" x={extra.x + extra.w / 2} y={extra.y + 52}>
            {extra.label}
          </text>
        </g>
      ))}
      <path className="bp-draw bp-wall" pathLength={1} d={decor.outline} />
      <g className="bp-openings">
        {decor.windows.map((w) => (
          <Window key={`${w.x}-${w.y}`} {...w} />
        ))}
        {decor.doors.map((d, index) => (
          <g key={`${d.x}-${d.y}`} style={{ "--i": index } as CSSProperties}>
            <Door {...d} />
          </g>
        ))}
      </g>
      {/* Řetězec kót nad půdorysem: značky na hranicích místností. */}
      <g className="bp-chain">
        <line className="bp-hair" x1={ticks[0]} y1={-18} x2={ticks.at(-1)} y2={-18} />
        {ticks.map((x) => (
          <g key={x}>
            <line className="bp-hair" x1={x} y1={-26} x2={x} y2={6} />
            <line className="bp-thin" x1={x - 5} y1={-13} x2={x + 5} y2={-23} />
          </g>
        ))}
      </g>
      {/* Vstup do bytu. */}
      <g className="bp-entry">
        {"x" in entry ? (
          <>
            <path className="bp-thin" d={`M${entry.x} 458v-22m-5 7 5-7 5 7`} />
            <text x={entry.x + 12} y={456}>
              VSTUP
            </text>
          </>
        ) : (
          <>
            <path className="bp-thin" d={`M-18 ${entry.y}h22m-7 -5 7 5-7 5`} />
            <text x={-38} y={entry.y - 10}>
              VSTUP
            </text>
          </>
        )}
      </g>
      <text className="bp-stamp" x={700} y={456} textAnchor="end">
        {title}
      </text>
    </svg>
  );
}
