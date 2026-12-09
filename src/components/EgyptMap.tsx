import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Property } from "@/data/types";
import { formatPrice } from "@/data/types";
import { SiteText } from "@/components/SiteText";
import { gridOrigin, HURGHADA, pinPosition } from "@/lib/tiles";

/**
 * Map of central Hurghada with one pin per listing that has coordinates filled in admin.
 * Tiles come from OpenStreetMap only after the visitor asks for the map (third-party request).
 */
export function EgyptMap({ properties }: { properties: Property[] }) {
  const [shown, setShown] = useState(false);
  const pins = properties.flatMap((p) => {
    const { lat, lng } = p.location;
    const at = typeof lat === "number" && typeof lng === "number" ? pinPosition(lat, lng) : null;
    return at ? [{ p, at }] : [];
  });
  const origin = gridOrigin(HURGHADA);
  const cells = Array.from({ length: HURGHADA.span ** 2 }, (_, i) => ({
    x: origin.x + (i % HURGHADA.span),
    y: origin.y + Math.floor(i / HURGHADA.span),
  }));
  return (
    <div className="eg-map-wrap">
      <div className="eg-map" data-shown={shown || undefined}>
        {shown ? (
          <>
            <div className="eg-tiles" aria-hidden>
              {cells.map((c) => (
                <img
                  key={`${c.x}-${c.y}`}
                  src={`https://tile.openstreetmap.org/${HURGHADA.zoom}/${c.x}/${c.y}.png`}
                  alt=""
                  width={256}
                  height={256}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>
            {pins.map(({ p, at }, i) => (
              <Link
                key={p.id}
                to="/nabidka/$slug"
                params={{ slug: p.slug }}
                className="eg-pin"
                style={{ left: `${at.left}%`, top: `${at.top}%` }}
                aria-label={`${p.title}, ${formatPrice(p)}`}
              >
                {String(i + 1).padStart(2, "0")}
              </Link>
            ))}
            <a
              className="eg-attribution"
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
            >
              © OpenStreetMap
            </a>
          </>
        ) : (
          <div className="eg-map-ask">
            <p className="bp-code">
              <SiteText>{"Hurghada · centrum"}</SiteText>
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setShown(true)}>
              <SiteText>{"Zobrazit mapu"}</SiteText>
            </button>
            <p className="text-xs text-muted-foreground">
              <SiteText>
                {"Mapa se načte ze serveru OpenStreetMap. Do té doby se nic neodesílá."}
              </SiteText>
            </p>
          </div>
        )}
      </div>
      {pins.length ? (
        <ol className="eg-legend">
          {pins.map(({ p }, i) => (
            <li key={p.id}>
              <span className="bp-code">{String(i + 1).padStart(2, "0")}</span>
              <Link to="/nabidka/$slug" params={{ slug: p.slug }}>
                {p.title}
              </Link>
              <span className="text-muted-foreground">{formatPrice(p)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          <SiteText>{"Přesnou polohu každého bytu Vám pošlu na vyžádání."}</SiteText>
        </p>
      )}
    </div>
  );
}
