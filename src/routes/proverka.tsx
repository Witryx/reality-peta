import { createFileRoute } from "@tanstack/react-router";
import { pageHead, websiteValues } from "@/lib/seo";
import { Proverka } from "@/components/Proverka";
import { SiteText } from "@/components/SiteText";

export const Route = createFileRoute("/proverka")({
  head: ({ matches }) =>
    pageHead(
      {
        title: "Prověrka nemovitosti z katastru zdarma",
        description:
          "Zadejte adresu a hned uvidíte parcelu, katastrální území a druh pozemku. Celý report nemovitosti včetně plomb Vám pošlu zdarma.",
        path: "/proverka",
      },
      websiteValues(matches),
    ),
  component: Page,
});

function Page() {
  return (
    <section className="bp-sheet py-16 md:py-24">
      <div className="container-page">
        <p className="eyebrow">
          <SiteText>{"Prověrka nemovitosti"}</SiteText>
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">
          <SiteText>{"Co o Vaší nemovitosti říká katastr?"}</SiteText>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          <SiteText>
            {
              "Napište adresu. Ukážu Vám parcelu, katastrální území a druh pozemku. Zdarma a bez registrace."
            }
          </SiteText>
        </p>
        <div className="mt-10">
          <Proverka />
        </div>
        <h2 className="mt-16 text-3xl leading-tight md:mt-24 md:text-4xl">
          <SiteText>{"Proč si nemovitost prověřit před prodejem"}</SiteText>
        </h2>
        <ul className="bp-points mt-8">
          <li>
            <h3 className="font-display text-xl">
              <SiteText>{"Víte, co přesně prodáváte"}</SiteText>
            </h3>
            <p className="mt-2 text-muted-foreground">
              <SiteText>
                {"Uvidíte parcelu, katastrální území a druh pozemku tak, jak jsou zapsané."}
              </SiteText>
            </p>
          </li>
          <li>
            <h3 className="font-display text-xl">
              <SiteText>{"Nic Vás nepřekvapí u podpisu"}</SiteText>
            </h3>
            <p className="mt-2 text-muted-foreground">
              <SiteText>
                {"Zástavy, věcná břemena a plomby ověřím ručně a pošlu Vám je v celém reportu."}
              </SiteText>
            </p>
          </li>
          <li>
            <h3 className="font-display text-xl">
              <SiteText>{"Je to zdarma a nezávazně"}</SiteText>
            </h3>
            <p className="mt-2 text-muted-foreground">
              <SiteText>
                {"Pracuji s veřejnými daty katastru. Nic neplatíte a k ničemu se nezavazujete."}
              </SiteText>
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
