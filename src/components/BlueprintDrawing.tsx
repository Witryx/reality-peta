import type { CSSProperties, ReactNode } from "react";
import type { PlanDecor, PlanRoom } from "@/data/floorplan";

/** Výřez výkresu: nad půdorysem je řetězec kót, pod ním rohové razítko. */
export const PLAN_VIEW = { x: 0, y: -44, w: 720, h: 508 };
const DOOR = 34;

/** Dveře: otvor ve zdi, křídlo a oblouk otevírání – jako na stavebním výkresu. */
function Door({ x, y, wall, flip, open }: PlanDecor["doors"][number]) {
  return (
    <g
      transform={`translate(${x} ${y})${wall === "v" ? " rotate(90)" : ""}${flip ? " scale(1 -1)" : ""}`}
    >
      <rect className="bp-gap" x={0} y={-6} width={open ? DOOR * 2 : DOOR} height={12} />
      {!open && (
        <>
          <line className="bp-thin" x1={0} y1={0} x2={0} y2={-DOOR} />
          <path className="bp-hair" d={`M0 ${-DOOR}A${DOOR} ${DOOR} 0 0 1 ${DOOR} 0`} />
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

/** Zařízení místností tenkou linkou. Souřadnice jsou od levého horního rohu místnosti. */
const furniture: Record<NonNullable<PlanRoom["furniture"]>, (w: number, h: number) => ReactNode> = {
  // Lavice podél zdi.
  hall: () => (
    <>
      <rect x={12} y={64} width={18} height={62} />
      <line x1={21} y1={64} x2={21} y2={126} />
    </>
  ),
  // Psací stůl s židlí a lampou.
  desk: (w) => (
    <>
      <rect x={w - 104} y={52} width={84} height={36} />
      <circle cx={w - 62} cy={108} r={11} />
      <circle cx={w - 34} cy={64} r={5} />
      <rect x={w - 96} y={60} width={30} height={20} />
    </>
  ),
  // Knihovna: police podél horní zdi.
  shelves: (w) => (
    <>
      <rect x={24} y={46} width={w - 48} height={16} />
      {Array.from({ length: Math.floor((w - 48) / 14) - 1 }, (_, i) => (
        <line key={i} x1={38 + i * 14} y1={46} x2={38 + i * 14} y2={62} />
      ))}
      <rect x={w - 72} y={92} width={44} height={44} rx={4} />
    </>
  ),
  // Trezor: skříň s kruhovým zámkem.
  safe: (w) => (
    <>
      <rect x={w / 2 - 24} y={56} width={48} height={48} />
      <rect x={w / 2 - 18} y={62} width={36} height={36} />
      <circle cx={w / 2} cy={80} r={9} />
      <path d={`M${w / 2 - 9} 80h18M${w / 2} 71v18`} />
    </>
  ),
  // Ateliér: fotoaparát na stativu a pozadí.
  studio: (w) => (
    <>
      <line x1={28} y1={50} x2={w - 28} y2={50} />
      <circle cx={w / 2} cy={112} r={9} />
      <path d={`M${w / 2} 112l-22 26M${w / 2} 112l22 26M${w / 2} 112v-24`} />
      <rect x={w / 2 - 8} y={80} width={16} height={10} />
    </>
  ),
  // Obývací pokoj: rohová sedačka, stolek a koberec.
  living: (w) => (
    <>
      <rect x={w - 190} y={46} width={150} height={96} />
      <rect x={w - 180} y={54} width={130} height={30} rx={4} />
      <rect x={w - 82} y={84} width={32} height={50} rx={4} />
      <circle cx={w - 130} cy={112} r={14} />
    </>
  ),
  // Terasa: stůl se čtyřmi židlemi.
  terrace: (w) => (
    <>
      <circle cx={w / 2} cy={92} r={20} />
      {[
        [0, -32],
        [0, 32],
        [-32, 0],
        [32, 0],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={w / 2 + (dx ?? 0)} cy={92 + (dy ?? 0)} r={8} />
      ))}
    </>
  ),
  // Technická místnost: rozvaděč a měřidla.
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
}: {
  rooms: PlanRoom[];
  decor: PlanDecor;
  title: string;
}) {
  const ticks = [...new Set(rooms.filter((r) => r.y === 20).flatMap((r) => [r.x, r.x + r.w]))].sort(
    (a, b) => a - b,
  );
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
        <g key={room.id} style={{ "--i": index } as CSSProperties}>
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
      <path className="bp-draw bp-wall" pathLength={1} d={decor.outline} />
      <g className="bp-openings">
        {decor.windows.map((w) => (
          <Window key={`${w.x}-${w.y}`} {...w} />
        ))}
        {decor.doors.map((d) => (
          <Door key={`${d.x}-${d.y}`} {...d} />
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
        <path className="bp-thin" d={`M${decor.entry.x} 458v-22m-5 7 5-7 5 7`} />
        <text x={decor.entry.x + 12} y={456}>
          VSTUP
        </text>
      </g>
      <text className="bp-stamp" x={700} y={456} textAnchor="end">
        {title}
      </text>
    </svg>
  );
}
