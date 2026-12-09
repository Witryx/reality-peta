import { createFileRoute } from "@tanstack/react-router";
import { pageHead, websiteValues } from "@/lib/seo";
import { SectionHead } from "@/components/Sections";
import { SaleTaxCheck } from "@/components/SaleTaxCheck";

export const Route = createFileRoute("/dan-z-prodeje")({
  head: ({ matches }) =>
    pageHead(
      {
        title: "Daň z prodeje nemovitosti – orientační test",
        description:
          "Odpovězte na pár otázek a zjistěte, zda je příjem z prodeje Vaší nemovitosti pravděpodobně osvobozen od daně z příjmů.",
        path: "/dan-z-prodeje",
      },
      websiteValues(matches),
    ),
  component: Page,
});

function Page() {
  return (
    <section className="bp-sheet py-16 md:py-24">
      <div className="container-page">
        <SectionHead
          as="h1"
          eyebrow="Daň z prodeje"
          title="Zaplatíte z prodeje daň?"
          intro="Odpovězte na pár otázek a hned uvidíte, jestli se Vás daň z příjmů pravděpodobně týká."
        />
        <SaleTaxCheck />
      </div>
    </section>
  );
}
