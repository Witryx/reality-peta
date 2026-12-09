import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { metaServerFields, track } from "@/lib/analytics";
import { attributionSummary } from "@/lib/attribution";
import {
  STORAGE_KEY,
  buildPayload,
  conditions,
  dispositions,
  emptyData,
  firstInvalidStep,
  hasCondition,
  hasDisposition,
  lastStep,
  parseSaved,
  propertyTypes,
  serialize,
  steps,
  validateStep,
  type WizardData,
} from "@/lib/valuation-wizard";
import { SocialIcons } from "./ContactLinks";
import { SuccessCoin } from "./LeadForm";
import { AddressSearch } from "./Proverka";
import { SiteText } from "./SiteText";
import { Button } from "./ui/button";

const headings = [
  "Kde se nemovitost nachází?",
  "O jakou nemovitost jde?",
  "Jak je nemovitost velká?",
  "V jakém je stavu?",
  "Kam Vám mám odhad poslat?",
] as const;

function Choices({
  name,
  options,
  value,
  onChange,
  labelledBy,
  error,
  columns,
}: {
  name: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  labelledBy: string;
  error?: string | undefined;
  columns: 2 | 3;
}) {
  const id = useId();
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`intent-choice wz-options wz-options-${columns}`}
      >
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span>
              <SiteText>{option}</SiteText>
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-destructive">
          <SiteText>{error}</SiteText>
        </p>
      )}
    </div>
  );
}

/** Průvodce odhadem ceny. Nikdy neukazuje automatickou cenu – odhad dělá makléř osobně. */
export function ValuationWizard({ defaultMessage }: { defaultMessage?: string | undefined }) {
  const [data, setData] = useState<WizardData>({ ...emptyData, message: defaultMessage ?? "" });
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [restored, setRestored] = useState(false);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const focus = useRef<"heading" | "error" | null>(null);

  // Obnova až po hydrataci, aby se serverové a klientské HTML nerozešlo.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = parseSaved(window.localStorage.getItem(STORAGE_KEY));
      if (saved) {
        setData((current) => ({
          ...saved.data,
          message: saved.data.message || current.message,
        }));
        setStep(saved.step);
      }
    } catch {
      // Úložiště může být zakázané; průvodce funguje i bez něj.
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored || state === "done" || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, serialize(step, data));
    } catch {
      // Plné nebo zakázané úložiště není důvod formulář zastavit.
    }
  }, [restored, state, step, data]);

  useEffect(() => {
    const target = focus.current;
    focus.current = null;
    if (target === "heading") headingRef.current?.focus();
    if (target === "error") {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (invalid?.matches("input, textarea")
        ? invalid
        : invalid?.querySelector<HTMLElement>("input")
      )?.focus();
    }
  }, [step, errors]);

  useEffect(() => {
    if (state === "done") successRef.current?.focus({ preventScroll: true });
  }, [state]);

  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) => {
    setData((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _fixed, ...rest }) => rest);
  };

  function go(next: number) {
    focus.current = "heading";
    setErrors({});
    setStep(next);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const found = validateStep(step, data, consent);
    if (Object.keys(found).length > 0) {
      focus.current = "error";
      setErrors(found);
      return;
    }
    if (step < lastStep) return go(step + 1);
    // Obnovený nebo ručně upravený stav: vrátit na první nevyplněný krok.
    const invalid = firstInvalidStep(data, consent);
    if (invalid !== -1) return go(invalid);

    setErrors({});
    setState("sending");
    const schedule = data.intent === "meeting";
    const meta = metaServerFields("form_submit_valuation", schedule);
    const payload = buildPayload(data, {
      attribution: attributionSummary(),
      website: String(new FormData(e.currentTarget).get("website") ?? ""),
      meta,
    });
    try {
      await api("/api/leads", { method: "POST", body: JSON.stringify(payload) });
    } catch {
      setState("error");
      return;
    }
    track(
      "form_submit_valuation",
      {},
      { email: payload.email, phone: payload.phone },
      meta.meta_event_id,
      schedule,
    );
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Viz výše.
    }
    setState("done");
  }

  if (state === "done") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="lead-success">
        <div className="lead-success-content">
          <SuccessCoin />
          <p className="eyebrow mt-6">
            <SiteText>{"Podklady k odhadu odeslány"}</SiteText>
          </p>
          <h3 className="lead-success-title mt-3">
            <SiteText>{"Děkuji, mám vše potřebné."}</SiteText>
          </h3>
          <p className="lead-success-copy mt-4 text-muted-foreground">
            <SiteText>{"Odborný odhad Vám pošlu do 24 hodin v pracovní dny."}</SiteText>
          </p>
          <div className="lead-success-social">
            <p className="mb-4 text-sm font-medium">
              <SiteText>{"Můžete mě také najít zde"}</SiteText>
            </p>
            <div className="flex justify-center">
              <SocialIcons />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const headingId = `${id}-heading`;
  const field = (name: "name" | "phone" | "email" | "size" | "message") => ({
    id: `${id}-${name}`,
    name,
    value: data[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(name, e.target.value),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-err` : undefined,
    className: "field",
  });
  const fieldError = (name: string) =>
    errors[name] && (
      <p id={`${id}-${name}-err`} className="mt-1 text-sm text-destructive">
        <SiteText>{errors[name]}</SiteText>
      </p>
    );
  const code = (index: number) => String(index + 1).padStart(2, "0");

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="wz">
      <ol
        className="wz-dim"
        aria-label="Postup formuláře"
        style={{ "--wz-progress": (step + 0.5) / steps.length } as React.CSSProperties}
      >
        {steps.map((item, index) => (
          <li
            key={item.id}
            aria-current={index === step ? "step" : undefined}
            data-done={index < step || undefined}
          >
            <span className="bp-code">
              {code(index)}
              <span className="wz-dim-name">
                {" / "}
                <SiteText>{item.label}</SiteText>
              </span>
            </span>
          </li>
        ))}
      </ol>

      <div key={step} className="wz-step">
        <p className="bp-code wz-here" aria-hidden="true">
          {code(step)}
          {" / "}
          <SiteText>{steps[step]?.label}</SiteText>
        </p>
        <h3 id={headingId} ref={headingRef} tabIndex={-1} className="wz-heading">
          <SiteText>{headings[step]}</SiteText>
        </h3>

        {step === 0 && (
          <AddressSearch
            value={data.location}
            onChange={(text) => set("location", text)}
            onPick={() => undefined}
            error={errors["location"]}
            hint="Adresy našeptává veřejný registr RÚIAN. Stačí i obec nebo městská část."
          />
        )}

        {step === 1 && (
          <Choices
            name="property_type"
            options={propertyTypes}
            value={data.type}
            onChange={(value) => set("type", value)}
            labelledBy={headingId}
            error={errors["type"]}
            columns={2}
          />
        )}

        {step === 2 && (
          <div className="grid gap-6">
            {hasDisposition(data.type) && (
              <div>
                <p id={`${id}-disposition`} className="mb-2 block text-sm font-medium">
                  <SiteText>{"Dispozice *"}</SiteText>
                </p>
                <Choices
                  name="disposition"
                  options={dispositions}
                  value={data.disposition}
                  onChange={(value) => set("disposition", value)}
                  labelledBy={`${id}-disposition`}
                  error={errors["disposition"]}
                  columns={3}
                />
              </div>
            )}
            <div>
              <label htmlFor={`${id}-size`} className="mb-1.5 block text-sm font-medium">
                <SiteText>
                  {data.type === "Pozemek" ? "Výměra pozemku (m²)" : "Užitná plocha (m²)"}
                </SiteText>
              </label>
              <input {...field("size")} inputMode="decimal" maxLength={10} />
              {fieldError("size")}
              <p className="mt-2 text-sm text-muted-foreground">
                <SiteText>{"Stačí přibližně. Přesnou výměru spolu ověříme."}</SiteText>
              </p>
            </div>
          </div>
        )}

        {step === 3 &&
          (hasCondition(data.type) ? (
            <Choices
              name="condition"
              options={conditions}
              value={data.condition}
              onChange={(value) => set("condition", value)}
              labelledBy={headingId}
              error={errors["condition"]}
              columns={2}
            />
          ) : (
            <p className="text-muted-foreground">
              <SiteText>{"U pozemku stav neřešíme. Pokračujte prosím dál."}</SiteText>
            </p>
          ))}

        {step === 4 && (
          <div className="grid gap-5">
            <div className="sr-only" aria-hidden="true">
              <label>
                <SiteText>{"Webová stránka"}</SiteText>
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium">
                  <SiteText>{"Jméno a příjmení *"}</SiteText>
                </label>
                <input {...field("name")} autoComplete="name" maxLength={120} />
                {fieldError("name")}
              </div>
              <div>
                <label htmlFor={`${id}-phone`} className="mb-1.5 block text-sm font-medium">
                  <SiteText>{"Telefon *"}</SiteText>
                </label>
                <input {...field("phone")} type="tel" autoComplete="tel" maxLength={40} />
                {fieldError("phone")}
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">
                <SiteText>{"E-mail *"}</SiteText>
              </label>
              <input {...field("email")} type="email" autoComplete="email" maxLength={255} />
              {fieldError("email")}
            </div>
            <div>
              <label htmlFor={`${id}-message`} className="mb-1.5 block text-sm font-medium">
                <SiteText>{"Zpráva"}</SiteText>
              </label>
              <textarea {...field("message")} rows={3} maxLength={2900} />
            </div>
            <fieldset className="intent-choice">
              <legend className="mb-2 block text-sm font-medium">
                <SiteText>{"Jak se Vám mám ozvat?"}</SiteText>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <label>
                  <input
                    type="radio"
                    name="intent"
                    value="meeting"
                    checked={data.intent === "meeting"}
                    onChange={() => set("intent", "meeting")}
                  />
                  <span>
                    <SiteText>{"Chci prohlídku nebo hovor"}</SiteText>
                  </span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="intent"
                    value="info"
                    checked={data.intent === "info"}
                    onChange={() => set("intent", "info")}
                  />
                  <span>
                    <SiteText>{"Stačí mi informace"}</SiteText>
                  </span>
                </label>
              </div>
            </fieldset>
            <div>
              <label className="flex items-start gap-3 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  name="consent"
                  className="mt-1 accent-primary"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (errors["consent"]) setErrors(({ consent: _fixed, ...rest }) => rest);
                  }}
                  aria-invalid={!!errors["consent"]}
                  aria-describedby={errors["consent"] ? `${id}-consent-err` : undefined}
                />
                <span>
                  <SiteText>
                    {"Souhlasím se zpracováním osobních údajů za účelem vyřízení dotazu dle"}
                  </SiteText>{" "}
                  <Link to="/ochrana-osobnich-udaju" className="underline">
                    <SiteText>{"zásad ochrany osobních údajů"}</SiteText>
                  </Link>
                  . *
                </span>
              </label>
              {fieldError("consent")}
            </div>
          </div>
        )}
      </div>

      {state === "error" && (
        <p role="alert" className="text-sm text-destructive">
          <SiteText>{"Odeslání se nepovedlo. Zkuste to prosím znovu za chvíli."}</SiteText>
        </p>
      )}

      <div className="wz-nav">
        {step > 0 && (
          <button type="button" className="btn btn-outline wz-back" onClick={() => go(step - 1)}>
            <ArrowLeft aria-hidden className="size-4" />
            <SiteText>{"Zpět"}</SiteText>
          </button>
        )}
        {step < lastStep ? (
          <button type="submit" className="btn btn-primary wz-next">
            <SiteText>{"Pokračovat"}</SiteText>
            <ArrowRight aria-hidden className="size-4" />
          </button>
        ) : (
          <Button
            type="submit"
            variant="valuation"
            disabled={state === "sending"}
            className="btn wz-next h-auto min-h-12 whitespace-normal"
          >
            <SiteText>
              {state === "sending" ? "Odesílám…" : "Získat odhad nemovitosti zdarma"}
            </SiteText>
            <ArrowUpRight aria-hidden />
          </Button>
        )}
      </div>
    </form>
  );
}
