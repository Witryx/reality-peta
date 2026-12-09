import { SiteText } from "@/components/SiteText";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { attachDragScroll } from "@/hooks/use-drag-scroll";
import { processSteps, services, testimonials } from "@/data/content";
import { aboutStory } from "@/data/about-copy";
import {
  Camera,
  ChartNoAxesCombined,
  House,
  KeyRound,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { LeadForm } from "./LeadForm";
import { ValuationWizard } from "./ValuationWizard";
import { ContactLinks } from "./ContactLinks";
import { Plus, ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { GoogleRating } from "./GoogleRating";

export function SectionHead({
  eyebrow,
  title,
  intro,
  as: Heading = "h2",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  /** První nadpis stránky má být h1. */
  as?: "h1" | "h2";
}) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">
        <SiteText>{eyebrow}</SiteText>
      </p>
      <Heading className="mt-4 text-4xl md:text-6xl">
        <SiteText>{title}</SiteText>
      </Heading>
      {intro && (
        <p className="mt-5 text-lg text-muted-foreground">
          <SiteText>{intro}</SiteText>
        </p>
      )}
    </div>
  );
}

const serviceIcons = {
  prodej: House,
  koupe: Search,
  pronajem: KeyRound,
  odhad: ChartNoAxesCombined,
  homestaging: Camera,
  "pravni-hypoteka": ShieldCheck,
} as const;

/** One shared call to action under the grid (only where `cta` is set) instead of one per card. */
export function ServicesGrid({ cta = false }: { cta?: boolean }) {
  return (
    <>
      <div className="services-grid mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => {
          const Icon = serviceIcons[s.slug as keyof typeof serviceIcons];
          return (
            <details key={s.slug} className="service-detail p-6 sm:p-8">
              <summary className="focus-visible:outline-ring">
                <span className="flex items-start justify-between gap-4">
                  <Icon className="service-icon" strokeWidth={1.35} aria-hidden="true" />
                  <Plus className="service-plus size-5 shrink-0" aria-hidden />
                </span>
                <h3 className="mt-6 text-2xl">
                  <SiteText>{s.title}</SiteText>
                </h3>
                <p className="service-description mt-3">
                  <SiteText>{s.text}</SiteText>
                </p>
              </summary>
              <p className="mt-5 border-t pt-5 text-sm leading-relaxed text-muted-foreground">
                <SiteText>{s.detail}</SiteText>
              </p>
            </details>
          );
        })}
      </div>
      {cta && (
        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline" className="btn btn-outline h-auto whitespace-normal">
            <Link to="/kontakt">
              <SiteText>{"Probrat možnosti "}</SiteText>
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}

export function ProcessList({ journey = false }: { journey?: boolean }) {
  return (
    <ol className={`${journey ? "process-journey " : ""}mt-14 grid gap-10 md:grid-cols-5 md:gap-6`}>
      {journey && (
        <li className="journey-rail" aria-hidden="true">
          <span className="journey-fill" />
          <span className="journey-key">
            <KeyRound strokeWidth={1.6} />
          </span>
        </li>
      )}
      {processSteps.map((s, i) => (
        <li key={s.title} className="process-step border-t border-foreground/20 pt-6">
          <span className="font-display text-5xl text-accent">{i + 1}</span>
          <h3 className="mt-4 text-xl">
            <SiteText>{s.title}</SiteText>
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            <SiteText>{s.text}</SiteText>
          </p>
          {s.note && (
            <p className="mt-3 border-l-2 border-primary pl-3 text-sm font-medium">
              <SiteText>{s.note}</SiteText>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

/**
 * Client references in a horizontal rail like the homepage offers: they move on by themselves
 * every 6 seconds and can be dragged with the mouse, swiped, scrolled with a touchpad or
 * browsed with the arrows. Any manual move pauses the automatic one for 10 seconds.
 */
export function Testimonials() {
  const rail = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const [edges, setEdges] = useState({ prev: false, next: true });
  const step = (dir: 1 | -1) => {
    const node = rail.current;
    if (!node) return;
    pausedUntil.current = Date.now() + 10000;
    const card = node.firstElementChild as HTMLElement | null;
    node.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 18), behavior: "smooth" });
  };
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const hold = () => (pausedUntil.current = Date.now() + 10000);
    const measure = () => {
      const max = node.scrollWidth - node.clientWidth;
      setEdges({ prev: node.scrollLeft > 4, next: node.scrollLeft < max - 4 });
    };
    measure();
    node.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const events = ["pointerdown", "pointerenter", "wheel", "focusin", "touchstart"] as const;
    events.forEach((e) => node.addEventListener(e, hold, { passive: true }));
    const detachDrag = attachDragScroll(node, hold);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = reduced
      ? 0
      : window.setInterval(() => {
          if (Date.now() < pausedUntil.current || document.hidden) return;
          if (node.scrollWidth <= node.clientWidth + 2) return;
          const card = node.firstElementChild as HTMLElement | null;
          const atEnd = node.scrollLeft + node.clientWidth >= node.scrollWidth - 4;
          node.scrollTo({
            left: atEnd ? 0 : node.scrollLeft + (card?.offsetWidth ?? 320) + 18,
            behavior: "smooth",
          });
        }, 6000);
    return () => {
      window.clearInterval(timer);
      node.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      events.forEach((e) => node.removeEventListener(e, hold));
      detachDrag();
    };
  }, []);
  return (
    <>
      <GoogleRating />
      <div
        className="testimonials-carousel mt-10 min-w-0"
        role="region"
        aria-label="Reference klientů"
      >
        <div ref={rail} className="compact-grid testimonial-rail">
          {testimonials.map((t, index) => (
            <div
              key={"title" in t ? t.title : t.name}
              className="testimonial-item"
              aria-label={`${index + 1} z ${testimonials.length}`}
            >
              {"kind" in t && t.kind === "case" ? (
                <figure className="testimonial-case flex h-full flex-col rounded-lg p-6 sm:p-8">
                  <p className="testimonial-case-kicker">
                    <SiteText>{"Z praxe"}</SiteText>
                  </p>
                  <h3 className="mt-3 font-display text-2xl leading-snug">
                    <SiteText>{t.title}</SiteText>
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    <SiteText>{t.text}</SiteText>
                  </p>
                  <figcaption className="mt-auto pt-6 text-sm">
                    <span className="font-semibold">
                      <SiteText>{t.context}</SiteText>
                    </span>
                  </figcaption>
                </figure>
              ) : (
                <figure className="flex h-full flex-col rounded-lg bg-card p-6 shadow-soft sm:p-8">
                  <div className="mb-4 flex items-center gap-2" aria-label="Hodnocení 5 z 5">
                    <span className="flex text-review-star" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </span>
                    <span className="text-sm font-semibold">5/5</span>
                  </div>
                  <span className="testimonial-mark" aria-hidden="true">
                    “
                  </span>
                  <blockquote className="font-display text-xl leading-snug">
                    „<SiteText>{t.text}</SiteText>“
                  </blockquote>
                  <figcaption className="mt-auto pt-6 text-sm">
                    <span className="font-semibold">
                      <SiteText>{t.name}</SiteText>
                    </span>
                    <span className="block text-muted-foreground">
                      <SiteText>{t.context}</SiteText>
                    </span>
                  </figcaption>
                </figure>
              )}
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="outline"
            size="icon"
            className="size-11 bg-card disabled:opacity-40"
            onClick={() => step(-1)}
            disabled={!edges.prev}
            aria-label="Předchozí reference"
            title="Předchozí reference"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-11 bg-card disabled:opacity-40"
            onClick={() => step(1)}
            disabled={!edges.next}
            aria-label="Další reference"
            title="Další reference"
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </>
  );
}

export function ValuationSection({
  standalone = false,
  withContact = false,
  compact = false,
  choice = false,
  defaultMessage,
}: {
  standalone?: boolean;
  /** Pre-filled first line of the message (e.g. valuation for a notary). */
  defaultMessage?: string | undefined;
  /** Homepage: just the pitch and the form, without the price compass. */
  compact?: boolean;
  /** Homepage: one form with two tabs (valuation / other question) and the contacts once. */
  withContact?: boolean;
  /** Homepage: a question or a free valuation, chosen right in the form. */
  choice?: boolean;
}) {
  const tabs = withContact || choice;
  const Heading = standalone ? "h1" : "h2";
  const [tab, setTab] = useState<"valuation" | "contact">("valuation");
  return (
    <section
      id="odhad"
      className="valuation-section border-y bg-valuation-surface py-16 md:py-24"
      data-reveal="line"
    >
      <div className="container-page grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="valuation-copy">
          <p className="eyebrow text-valuation-ink">
            <SiteText>{"Řešíte změnu bydlení?"}</SiteText>
          </p>
          {choice ? (
            <Heading className="mt-5 text-3xl leading-tight md:text-[2.6rem]">
              <SiteText>{"Začněme jednoduše."}</SiteText>
            </Heading>
          ) : (
            <Heading className="mt-5 text-4xl leading-tight md:text-5xl">
              <SiteText>{"Víte, za kolik se prodal"}</SiteText>
              <br className="hidden md:block" />
              <SiteText>{" byt ve Vašem domě?"}</SiteText>
            </Heading>
          )}
          <p className="mt-8 max-w-md font-display text-2xl font-medium leading-snug">
            {choice ? (
              <SiteText>{"Napište mi pár údajů. Odhad je pro nové klienty "}</SiteText>
            ) : (
              <SiteText>{"Já to zjistím. Pro nové klienty "}</SiteText>
            )}
            <span className="text-valuation-ink">
              <SiteText>{"zdarma."}</SiteText>
            </span>
          </p>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            <SiteText>
              {
                "Napište mi pár základních údajů. Odhad postavím na skutečných prodejích v okolí — nezávazně a diskrétně."
              }
            </SiteText>
          </p>
          {!compact && (
            <div className="price-compass mt-8">
              <p className="price-compass-title">
                <SiteText>{"Proč na ceně tolik záleží"}</SiteText>
              </p>
              <div className="price-compass-bar" aria-hidden="true">
                <span className="price-compass-real" />
                <span className="price-compass-needle">
                  <span>
                    <SiteText>{"Vaše cena"}</SiteText>
                  </span>
                </span>
              </div>
              <div className="price-compass-zones">
                <span>
                  <SiteText>{"Podhodnocená"}</SiteText>
                </span>
                <strong>
                  <SiteText>{"Reálná cena"}</SiteText>
                </strong>
                <span>
                  <SiteText>{"Přestřelená"}</SiteText>
                </span>
              </div>
              <p className="price-compass-note">
                <SiteText>
                  {
                    "Podhodnocená cena vás připraví o peníze. Přestřelená prodej zbytečně natahuje a nemovitost na trhu „okouká“. Odhad proto stavím na skutečných prodejích v okolí."
                  }
                </SiteText>
              </p>
            </div>
          )}
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li>
              <SiteText>{"Ozvu se Vám ještě týž den, osobně"}</SiteText>
            </li>
            <li>
              <SiteText>{"Bez závazků. Bez nátlaku."}</SiteText>
            </li>
          </ul>
          {withContact && (
            <div className="mt-10 border-t pt-8">
              <p className="reply-status">
                <span className="status-dot" aria-hidden />
                <SiteText>{"Zprávy čtu a odpovídám na ně osobně"}</SiteText>
              </p>
              <ContactLinks className="mt-6" />
            </div>
          )}
        </div>
        <div className="valuation-form">
          {choice && (
            <p className="form-tabs-label">
              <SiteText>{"S čím Vám mohu pomoci?"}</SiteText>
            </p>
          )}
          {tabs && (
            <div className="form-tabs" role="tablist" aria-label="Typ dotazu">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "valuation"}
                onClick={() => setTab("valuation")}
              >
                <SiteText>{"Odhad ceny zdarma"}</SiteText>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "contact"}
                onClick={() => setTab("contact")}
              >
                {choice ? (
                  <SiteText>{"Dotaz k nemovitosti"}</SiteText>
                ) : (
                  <SiteText>{"Jiný dotaz"}</SiteText>
                )}
              </button>
            </div>
          )}
          {tab === "valuation" || !tabs ? (
            <ValuationWizard defaultMessage={defaultMessage} />
          ) : (
            <LeadForm kind="contact" submitLabel={choice ? "Odeslat dotaz" : "Odeslat zprávu"} />
          )}
        </div>
      </div>
    </section>
  );
}

export function AboutTeaser({ full = false }: { full?: boolean }) {
  const Heading = full ? "h1" : "h2";
  return (
    <div className="max-w-3xl">
      <div>
        <p className="eyebrow">
          <SiteText>{"O mně"}</SiteText>
        </p>
        <Heading className="mt-4 text-4xl md:text-5xl">
          <SiteText>{"Řeknu Vám i to, co slyšet nechcete."}</SiteText>
        </Heading>
        <p className="mt-6 text-lg text-muted-foreground">
          <SiteText>{aboutStory}</SiteText>
        </p>
        {!full && (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/o-mne" className="btn btn-outline">
              <SiteText>{"Více o mně"}</SiteText>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
