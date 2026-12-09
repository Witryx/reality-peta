import { useEffect, useId, useRef, useState } from "react";
import { api } from "@/lib/api";
import {
  resultSummary,
  type ProverkaResponse,
  type ProverkaResult,
  type Suggestion,
} from "@/lib/proverka";
import { LeadForm } from "./LeadForm";
import { SiteText } from "./SiteText";

type State =
  | { step: "idle" }
  | { step: "loading"; address: string }
  | { step: "result"; result: ProverkaResult }
  | { step: "manual"; address: string; notFound: boolean };

/** Našeptávač adres z RÚIAN podle vzoru WAI-ARIA combobox (šipky, Enter, Esc). */
export function AddressSearch({
  onPick,
  value: controlled,
  onChange,
  hint,
  error,
}: {
  onPick: (item: Suggestion) => void;
  /** Řízená hodnota: volající pak dostává i volný text, který není z našeptávače. */
  value?: string | undefined;
  onChange?: ((text: string) => void) | undefined;
  hint?: string | undefined;
  error?: string | undefined;
}) {
  const [inner, setInner] = useState("");
  const value = controlled ?? inner;
  const setValue = (text: string) => {
    setInner(text);
    onChange?.(text);
  };
  const [items, setItems] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const id = useId();
  const picked = useRef("");

  useEffect(() => {
    const q = value.trim();
    if (q.length < 3 || q === picked.current) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      api<{ items: Suggestion[] }>(`/api/proverka/naseptavac?q=${encodeURIComponent(q)}`, {
        signal: controller.signal,
      })
        .then((data) => {
          setItems(data.items);
          setActive(-1);
          // Obnovená hodnota (průvodce odhadem) nesmí seznam otevřít bez zaměření pole.
          setOpen(document.activeElement?.id === id);
        })
        .catch(() => undefined);
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value, id]);

  function pick(item: Suggestion) {
    picked.current = item.text;
    setValue(item.text);
    setOpen(false);
    onPick(item);
  }
  const shown = open && items.length > 0;
  return (
    <div className="pv-combo">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        <SiteText>{"Adresa nemovitosti"}</SiteText>
      </label>
      <input
        id={id}
        className="field"
        role="combobox"
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : `${id}-hint`}
        autoComplete="off"
        placeholder="Začněte psát ulici a číslo domu"
        maxLength={120}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (!shown) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const step = e.key === "ArrowDown" ? 1 : -1;
            setActive((active + step + items.length) % items.length);
          }
          const current = items[active];
          if (e.key === "Enter" && current) {
            e.preventDefault();
            pick(current);
          }
        }}
      />
      <ul id={`${id}-list`} role="listbox" className="pv-list" hidden={!shown}>
        {items.map((item, index) => (
          <li
            key={item.key}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            onMouseDown={(e) => {
              e.preventDefault();
              pick(item);
            }}
          >
            {item.text}
          </li>
        ))}
      </ul>
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm text-destructive">
          <SiteText>{error}</SiteText>
        </p>
      )}
      <p id={`${id}-hint`} className="mt-2 text-sm text-muted-foreground">
        <SiteText>
          {hint ?? "Adresy našeptává veřejný registr RÚIAN. Vyberte svou adresu ze seznamu."}
        </SiteText>
      </p>
    </div>
  );
}

function Row({ label, value, locked }: { label: string; value: string | null; locked?: boolean }) {
  return (
    <div className={locked ? "pv-locked" : undefined}>
      <dt className="bp-label">
        <SiteText>{label}</SiteText>
      </dt>
      <dd>{locked ? <SiteText>{"V plném reportu"}</SiteText> : (value ?? "neuvedeno")}</dd>
    </div>
  );
}

function Report({ result }: { result: ProverkaResult }) {
  const [full, setFull] = useState(false);
  const r = result;
  // Mapa se stahuje přes fetch: vývojový server Vite požadavky obrázků na /api nepustí k aplikaci.
  const [map, setMap] = useState<string | null>(null);
  useEffect(() => {
    let url = "";
    fetch(`/api/proverka/mapa?x=${r.point.x}&y=${r.point.y}`)
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (!blob) return;
        url = URL.createObjectURL(blob);
        setMap(url);
      })
      .catch(() => undefined);
    return () => URL.revokeObjectURL(url);
  }, [r.point.x, r.point.y]);
  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="pv-sheet" aria-live="polite">
        <div className="pv-map">
          {map && (
            <img
              src={map}
              alt={`Výřez katastrální mapy, parcela ${r.parcel}, katastrální území ${r.cadastralArea}`}
              width={640}
              height={420}
            />
          )}
        </div>
        <div className="p-5">
          <p className="bp-code">
            <SiteText>{"Výpis z katastru nemovitostí"}</SiteText>
          </p>
          <h2 className="mt-2 text-2xl leading-tight">{r.address}</h2>
        </div>
        <dl className="pv-rows">
          <Row label="Parcela" value={r.parcel} />
          <Row label="Katastrální území" value={r.cadastralArea} />
          <Row label="Druh pozemku" value={r.landType} />
          <Row
            label="Výměra"
            value={r.area ? `${r.area.toLocaleString("cs-CZ")} m²` : null}
            locked={!full}
          />
          <Row label="List vlastnictví" value={r.lv ? String(r.lv) : null} locked={!full} />
          <Row
            label="Stavba"
            value={r.building ? [r.building.type, r.building.use].filter(Boolean).join(", ") : null}
            locked={!full}
          />
          <Row
            label="Způsob ochrany"
            value={r.protection.length ? r.protection.join("; ") : "bez záznamu"}
            locked={!full}
          />
          <Row
            label="Plomba"
            value={r.seal ? "Ano – u katastru probíhá řízení" : "Ne"}
            locked={!full}
          />
        </dl>
        <p className="border-t p-5 text-sm leading-relaxed text-muted-foreground">
          <SiteText>
            {
              "Údaje jsou z katastru nemovitostí (ČÚZK). Zástavní práva a věcná břemena jsou na listu vlastnictví, ty Vám ověřím osobně. Územní plán Vám ověřím osobně."
            }
          </SiteText>
        </p>
        {full && (
          <p className="pv-noprint border-t p-5">
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <SiteText>{"Uložit report jako PDF"}</SiteText>
            </button>
          </p>
        )}
      </div>
      <div className="pv-noprint">
        <h2 className="text-3xl leading-tight">
          <SiteText>{"Celý report nemovitosti"}</SiteText>
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          <SiteText>
            {
              "Výměru, list vlastnictví, ochranu a plomby Vám zobrazím hned po odeslání. K tomu se Vám ozvu a projdu s Vámi, co z toho plyne pro prodej."
            }
          </SiteText>
        </p>
        <div className="mt-6">
          <LeadForm
            kind="contact"
            source="proverka"
            submitLabel="Zobrazit celý report"
            defaultMessage={`Prosím o report nemovitosti: ${r.address}`}
            messageSuffix={resultSummary(r)}
            onDone={() => setFull(true)}
          />
        </div>
      </div>
    </div>
  );
}

/** Prověrka nemovitosti: adresa → údaje z katastru → celý report po zadání kontaktu. */
export function Proverka() {
  const [state, setState] = useState<State>({ step: "idle" });
  async function check(item: Suggestion) {
    setState({ step: "loading", address: item.text });
    try {
      const query = new URLSearchParams({ key: item.key, text: item.text });
      const data = await api<ProverkaResponse>(`/api/proverka?${query}`);
      setState(
        data.ok
          ? { step: "result", result: data.result }
          : { step: "manual", address: item.text, notFound: data.reason === "not_found" },
      );
    } catch {
      setState({ step: "manual", address: item.text, notFound: false });
    }
  }
  return (
    <div>
      <div className="max-w-2xl">
        <AddressSearch onPick={check} />
      </div>
      {state.step === "loading" && (
        <p role="status" className="mt-8 text-muted-foreground">
          <SiteText>{"Hledám v katastru nemovitostí…"}</SiteText>
        </p>
      )}
      {state.step === "result" && <Report key={state.result.address} result={state.result} />}
      {state.step === "manual" && (
        <div className="mt-10 max-w-2xl" role="status">
          <h2 className="text-3xl leading-tight">
            <SiteText>{"Prověřím ji pro Vás ručně"}</SiteText>
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {state.notFound ? (
              <SiteText>
                {
                  "K této adrese jsem v katastru automaticky nenašel stavbu. Podívám se na ni osobně."
                }
              </SiteText>
            ) : (
              <SiteText>
                {
                  "Automatická prověrka teď není dostupná. Pošlete mi adresu a report Vám připravím sám."
                }
              </SiteText>
            )}
          </p>
          <div className="mt-6">
            <LeadForm
              key={state.address}
              kind="contact"
              source="proverka"
              submitLabel="Prověřit ručně"
              defaultMessage={`Prosím o prověrku nemovitosti: ${state.address}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
