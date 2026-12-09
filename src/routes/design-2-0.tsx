import { createFileRoute, notFound } from "@tanstack/react-router";
import { DimensionLine, FloorPlan, SectionCut } from "@/components/Blueprint";
import { egyptDecor, egyptRooms, serviceDecor, serviceRooms } from "@/data/floorplan";

/** Katalog komponent verze 2.0. Jen při vývoji; v produkci stránka neexistuje. */
export const Route = createFileRoute("/design-2-0")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  head: () => ({
    meta: [{ title: "Design 2.0 – katalog" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Catalog,
});

function Catalog() {
  return (
    <div className="bp-sheet py-16">
      <div className="container-page grid gap-16">
        <header>
          <p className="bp-code">00 / KATALOG</p>
          <h1 className="mt-3 text-5xl">Půdorys – design systém 2.0</h1>
        </header>
        <section>
          <p className="bp-code">01 / DimensionLine</p>
          <DimensionLine>Kóta s popiskem</DimensionLine>
        </section>
        <section>
          <p className="bp-code">02 / FloorPlan – služby (Room, RoomPanel)</p>
          <FloorPlan
            rooms={serviceRooms}
            decor={serviceDecor}
            title="PŮDORYS SLUŽEB · VÝKRES 01"
            name="katalog-sluzby"
            caption="7 místností"
          />
        </section>
        <section>
          <p className="bp-code">03 / FloorPlan – Egypt</p>
          <FloorPlan
            rooms={egyptRooms}
            decor={egyptDecor}
            title="BYT V HURGHADĚ · VÝKRES 02"
            name="katalog-egypt"
            caption="Co je v ceně bytu"
          />
        </section>
        <section className="max-w-md">
          <p className="bp-code">04 / SectionCut (mobil)</p>
          <div className="mt-4 [&_.bp-cut]:!grid">
            <SectionCut rooms={egyptRooms} name="katalog-rez" />
          </div>
        </section>
      </div>
    </div>
  );
}
