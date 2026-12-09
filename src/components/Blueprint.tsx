import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { playSound, setSoundEnabled, soundEnabled } from "@/lib/sound";
import type { PlanDecor, PlanRoom } from "@/data/floorplan";
import { BlueprintDrawing, PLAN_VIEW as VIEW } from "./BlueprintDrawing";
import { SiteText } from "./SiteText";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

/** Kótovací čára s popiskem, jako na stavebním výkresu. Čistě dekorativní rám pro text. */
export function DimensionLine({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`bp-dim ${className}`}>
      <span>{children}</span>
    </p>
  );
}

/** Obsah jedné místnosti – sdílí ho panel na počítači i rozbalené patro na mobilu. */
function RoomContent({ room }: { room: PlanRoom }) {
  return (
    <>
      <p className="bp-worry">
        „<SiteText>{room.worry}</SiteText>“
      </p>
      <p className="mt-4 leading-relaxed">
        <SiteText>{room.text}</SiteText>
      </p>
      <p className="bp-label mt-6">
        <SiteText>{"Co pro Vás udělám"}</SiteText>
      </p>
      <ul className="bp-list mt-3">
        {room.items.map((item) => (
          <li key={item}>
            <SiteText>{item}</SiteText>
          </li>
        ))}
      </ul>
      <p className="bp-risk mt-6">
        <SiteText>{room.risk}</SiteText>
      </p>
      <Link to={room.cta.to} className="btn btn-primary mt-6 h-auto">
        <SiteText>{room.cta.label}</SiteText>
        <ArrowUpRight className="size-4" aria-hidden />
      </Link>
    </>
  );
}

/** Místnost ve výkresu: skutečné tlačítko položené přesně nad svůj obdélník v SVG. */
export function Room({
  room,
  onOpen,
  onHot,
}: {
  room: PlanRoom;
  onOpen: (room: PlanRoom) => void;
  /** Hlásí výkresu, nad kterou místností je kurzor nebo fokus (zvýrazní její zařízení). */
  onHot?: (id: string | null) => void;
}) {
  const enter = () => {
    onHot?.(room.id);
    playSound("tick");
  };
  return (
    <button
      type="button"
      className="bp-room"
      style={{
        left: pct(room.x - VIEW.x, VIEW.w),
        top: pct(room.y - VIEW.y, VIEW.h),
        width: pct(room.w, VIEW.w),
        height: pct(room.h, VIEW.h),
      }}
      data-align={room.align}
      onClick={() => {
        playSound("open");
        onOpen(room);
      }}
      onPointerEnter={enter}
      onPointerLeave={() => onHot?.(null)}
      onFocus={() => onHot?.(room.id)}
      onBlur={() => onHot?.(null)}
      aria-haspopup="dialog"
    >
      <span className="bp-code">{room.code}</span>
      <ArrowUpRight className="bp-room-arrow" aria-hidden />
      <span className="bp-room-name">
        <SiteText>{room.name}</SiteText>
      </span>
      <span className="bp-room-title">
        <SiteText>{room.title}</SiteText>
      </span>
    </button>
  );
}

/** Panel místnosti: dialog s fokusem uvnitř, zavírá se klávesou Esc i křížkem. */
export function RoomPanel({ room, onClose }: { room: PlanRoom | null; onClose: () => void }) {
  return (
    <Dialog open={room !== null} onOpenChange={(open) => !open && onClose()}>
      {room && (
        <DialogContent className="bp-panel">
          <p className="bp-code">{room.code}</p>
          <DialogTitle className="font-display text-3xl leading-tight">
            <SiteText>{room.title}</SiteText>
          </DialogTitle>
          <DialogDescription className="sr-only">
            <SiteText>{room.name}</SiteText>
          </DialogDescription>
          <div>
            <RoomContent room={room} />
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

/** Mobil: řez domem po patrech. Rozbalování funguje i bez JavaScriptu. */
export function SectionCut({ rooms, name }: { rooms: PlanRoom[]; name: string }) {
  return (
    <div className="bp-cut">
      {rooms.map((room) => (
        <details key={room.id} name={name} className="bp-floor">
          <summary>
            <span className="bp-code">{room.code}</span>
            <span className="bp-room-name">
              <SiteText>{room.name}</SiteText>
            </span>
            <span className="bp-room-title">
              <SiteText>{room.title}</SiteText>
            </span>
          </summary>
          <div className="bp-floor-body">
            <RoomContent room={room} />
          </div>
        </details>
      ))}
    </div>
  );
}

/**
 * Interaktivní půdorys: na počítači výkres s místnostmi, na mobilu řez po patrech.
 * Výkres se při příchodu do okna „nakreslí“ (CSS, bez posluchačů scrollu); bez JavaScriptu
 * a při omezeném pohybu je rovnou hotový.
 */
export function FloorPlan({
  rooms,
  decor,
  title,
  name,
  caption,
}: {
  rooms: PlanRoom[];
  decor: PlanDecor;
  /** Text rohového razítka výkresu. */
  title: string;
  /** Jedinečný název skupiny pater na stránce. */
  name: string;
  /** Text kóty pod výkresem. */
  caption: string;
}) {
  const [open, setOpen] = useState<PlanRoom | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [sound, setSound] = useState(false);
  // Uloženou volbu zvuku čteme až v prohlížeči, aby se serverové HTML nelišilo.
  useEffect(() => setSound(soundEnabled()), []);
  return (
    <div className="bp-plan" data-reveal="plan">
      <div className="bp-drawing" data-hot={hot ?? undefined}>
        <BlueprintDrawing rooms={rooms} decor={decor} title={title} hot={hot} />
        {rooms.map((room) => (
          <Room key={room.id} room={room} onOpen={setOpen} onHot={setHot} />
        ))}
        <button
          type="button"
          className="bp-sound"
          aria-pressed={sound}
          onClick={() => {
            setSoundEnabled(!sound);
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          <SiteText>{sound ? "Zvuk zapnutý" : "Zvuk vypnutý"}</SiteText>
        </button>
      </div>
      <DimensionLine className="bp-plan-dim">
        <SiteText>{caption}</SiteText>
      </DimensionLine>
      <SectionCut rooms={rooms} name={name} />
      {/* Bez JavaScriptu tlačítka výkresu nic neotevřou – ukáže se proto řez s plným obsahem. */}
      <noscript>
        <style>
          {".bp-drawing,.bp-plan-dim{display:none!important}.bp-cut{display:grid!important}"}
        </style>
      </noscript>
      <RoomPanel room={open} onClose={() => setOpen(null)} />
    </div>
  );
}
