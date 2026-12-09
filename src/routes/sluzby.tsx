import { SiteImage } from "@/components/SiteImage";
import { SiteText } from "@/components/SiteText";
import { useWebsiteImageHidden } from "@/lib/website-context";
import { createFileRoute, Link } from "@tanstack/react-router";
import kitchen from "@/assets/prop-kitchen.jpg";
import { pageHead, websiteValues } from "@/lib/seo";
import { ProcessList, SectionHead } from "@/components/Sections";
import { DimensionLine, FloorPlan } from "@/components/Blueprint";
import { serviceDecor, serviceRooms } from "@/data/floorplan";
import { FaqSection } from "@/components/FaqSection";
import { EgyptSection } from "@/components/EgyptSection";

export const Route = createFileRoute("/sluzby")({
  head: ({ matches }) =>
    pageHead(
      {
        title: "Služby – prodej, koupě, pronájem, odhad",
        description:
          "Kompletní realitní servis: prodej, koupě, pronájem, odhad ceny, homestaging, marketing a právní i hypoteční služby.",
        path: "/sluzby",
      },
      websiteValues(matches),
    ),
  component: Page,
});

function Page() {
  const hidden = useWebsiteImageHidden("image.services");
  return (
    <>
      <section className="bp-sheet py-16 md:py-24">
        <div className="container-page">
          <SectionHead
            as="h1"
            eyebrow="Služby napříč Českem"
            title="Vše kolem vašeho bydlení na jednom místě"
            intro="Prodej má sedm kroků. Klikněte na kterýkoli z nich a uvidíte, co přesně pro Vás udělám."
          />
          <FloorPlan
            rooms={serviceRooms}
            decor={serviceDecor}
            title="PŮDORYS SLUŽEB · VÝKRES 01"
            name="sluzby"
            caption="Od prvního hovoru po předání klíčů"
          />
        </div>
      </section>
      <EgyptSection />
      <section
        className={`container-page grid gap-10 pb-20 ${hidden ? "" : "md:grid-cols-2"} md:items-center`}
      >
        <SiteImage
          imageKey="image.services"
          src={kitchen}
          alt="Interiér připravený k prodeji"
          loading="lazy"
          width={1200}
          height={912}
          className="aspect-[4/3] w-full rounded-lg object-cover"
        />
        <div>
          <h2 className="text-4xl">
            <SiteText>{"Prezentace, která prodává"}</SiteText>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            <SiteText>
              {
                "Kvalitní fotografie, video a virtuální prohlídka dnes rozhodují o tom, kdo přijde na prohlídku. Proto každou nemovitost připravím tak, aby vynikla – bez přehánění a bez klišé."
              }
            </SiteText>
          </p>
          <Link to="/odhad-ceny" className="btn btn-primary mt-8">
            <SiteText>{"Nezávazný odhad ceny"}</SiteText>
          </Link>
        </div>
      </section>
      <section className="bg-ink py-20 text-ink-foreground md:py-28">
        <div className="container-page [&_.eyebrow]:text-ink-foreground/60 [&_p]:text-ink-foreground/75">
          <SectionHead eyebrow="Jak pracuji" title="Proces prodeje" />
          <ProcessList journey />
          <DimensionLine className="bp-journey-dim">
            <SiteText>{"Prodej obvykle trvá 2–6 měsíců při správné ceně"}</SiteText>
          </DimensionLine>
        </div>
      </section>
      <section className="bp-sheet py-20 md:py-28">
        <div className="container-page">
          <div className="bp-strip">
            <SectionHead
              eyebrow="Daň z prodeje"
              title="Zaplatíte z prodeje daň?"
              intro="Odpovězte na pár otázek a hned uvidíte, jestli se Vás daň z příjmů pravděpodobně týká."
            />
            <Link to="/dan-z-prodeje" className="btn btn-primary">
              <SiteText>{"Zjistit, jestli platím daň"}</SiteText>
            </Link>
          </div>
        </div>
      </section>
      <FaqSection />
    </>
  );
}
