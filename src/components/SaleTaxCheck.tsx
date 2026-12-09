import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { saleTaxOutcome, type SaleTaxOutcome, type YesNoUnsure } from "@/lib/calculators";
import { SiteText } from "./SiteText";

const LAW_URL = "https://www.zakonyprolidi.cz/cs/1992-586#p4";

const yesNo: [string, string][] = [
  ["yes", "Ano"],
  ["no", "Ne"],
];
const yesNoUnsure: [string, string][] = [...yesNo, ["unsure", "Nevím"]];

const outcomes: Record<SaleTaxOutcome, { title: string; text: string }> = {
  exempt: {
    title: "Pravděpodobně osvobozeno",
    text: "Podle Vašich odpovědí příjem z prodeje pravděpodobně splňuje podmínky osvobození od daně z příjmů.",
  },
  not_exempt: {
    title: "Pravděpodobně ne",
    text: "Podle Vašich odpovědí podmínky osvobození pravděpodobně splněné nejsou. Kolik daň vyjde, Vám spočítá daňový poradce.",
  },
  assess: {
    title: "Nutné posoudit",
    text: "Vaši situaci dotazník spolehlivě nevyhodnotí. Rozhodují podrobnosti, které posoudí daňový poradce.",
  },
};

/** Skupina přepínačů. Hodnoty (value) jsou nezávislé na upravitelných popiscích. */
function Choice({
  name,
  legend,
  options,
  hint,
  onPick,
}: {
  name: string;
  legend: string;
  options: [string, string][];
  hint?: string;
  onPick?: (value: string) => void;
}) {
  return (
    <fieldset className="intent-choice">
      <legend className="mb-2 block text-sm font-medium">
        <SiteText>{legend}</SiteText>
      </legend>
      <div className="calc-options">
        {options.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name={name}
              value={value}
              required
              onChange={() => onPick?.(value)}
            />
            <span>
              <SiteText>{label}</SiteText>
            </span>
          </label>
        ))}
      </div>
      {hint && (
        <p className="calc-hint">
          <SiteText>{hint}</SiteText>
        </p>
      )}
    </fieldset>
  );
}

function Years({ name, label }: { name: string; label: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        <SiteText>{label}</SiteText>
      </label>
      <input
        id={id}
        name={name}
        className="field calc-years"
        type="number"
        inputMode="numeric"
        min={0}
        max={150}
        step={1}
        required
      />
    </div>
  );
}

/** Orientační test, zda je příjem z prodeje nemovitosti osvobozen od daně (§ 4 zákona č. 586/1992 Sb.). */
export function SaleTaxCheck() {
  const [home, setHome] = useState("");
  const [inherited, setInherited] = useState("");
  const [result, setResult] = useState<{ outcome: SaleTaxOutcome; housing: boolean } | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (name: string) => String(data.get(name) ?? "");
    const years = (name: string) => (get(name).trim() ? Number(get(name)) : Number.NaN);
    const outcome = saleTaxOutcome({
      businessAssets: get("businessAssets") as YesNoUnsure,
      futureContract: get("futureContract") as YesNoUnsure,
      home: get("home") === "yes",
      livedTwoYears: get("livedTwoYears") === "yes",
      acquiredBefore2021: get("acquired") === "before2021",
      yearsOwned: years("yearsOwned"),
      inherited: get("inherited") as "no" | "direct" | "other",
      deceasedYears: years("deceasedYears"),
      proceedsForHousing: get("proceeds") as YesNoUnsure,
    });
    setResult({ outcome, housing: outcome === "exempt" && get("proceeds") === "yes" });
  }

  const shown = result && outcomes[result.outcome];
  return (
    <div className="calc-tax">
      {/* Po změně odpovědi starý výsledek zmizí, aby neodpovídal jiným údajům. */}
      <form
        className="calc-sheet calc-questions"
        onSubmit={submit}
        onChange={() => setResult(null)}
      >
        <Choice
          name="home"
          legend="Prodáváte rodinný dům nebo byt, ve kterém bydlíte?"
          options={[
            ["yes", "Ano"],
            ["no", "Ne, jinou nemovitost"],
          ]}
          onPick={setHome}
        />
        {home === "yes" && (
          <Choice
            name="livedTwoYears"
            legend="Bydlíte v ní nejméně 2 roky bez přerušení až do prodeje?"
            options={yesNo}
          />
        )}
        <Choice
          name="acquired"
          legend="Kdy jste nemovitost nabyli?"
          options={[
            ["before2021", "Před rokem 2021"],
            ["from2021", "V roce 2021 nebo později"],
          ]}
        />
        <Years name="yearsOwned" label="Kolik celých let ji vlastníte?" />
        <Choice
          name="inherited"
          legend="Zdědili jste ji?"
          options={[
            ["no", "Ne"],
            ["direct", "Ano, po příbuzném v přímé řadě nebo po manželovi"],
            ["other", "Ano, po někom jiném"],
          ]}
          hint="Přímá řada jsou rodiče, prarodiče, děti a vnoučata."
          onPick={setInherited}
        />
        {inherited === "direct" && (
          <Years name="deceasedYears" label="Kolik celých let ji před Vámi vlastnil zůstavitel?" />
        )}
        <Choice
          name="proceeds"
          legend="Použijete peníze z prodeje na vlastní bydlení?"
          options={yesNoUnsure}
        />
        <Choice
          name="businessAssets"
          legend="Je nebo byla nemovitost v obchodním majetku, tedy vedená v podnikání?"
          options={yesNoUnsure}
        />
        <Choice
          name="futureContract"
          legend="Podepsali jste už dříve smlouvu o budoucím prodeji?"
          options={yesNoUnsure}
        />
        <div>
          <button type="submit" className="btn btn-primary">
            <SiteText>{"Vyhodnotit"}</SiteText>
          </button>
        </div>
      </form>

      <div className="calc-tax-side">
        <div aria-live="polite">
          {shown && (
            <div className="calc-outcome">
              <p className="bp-label">
                <SiteText>{"Osvobození od daně z příjmů"}</SiteText>
              </p>
              <h3>
                <SiteText>{shown.title}</SiteText>
              </h3>
              <p className="mt-3 leading-relaxed">
                <SiteText>{shown.text}</SiteText>
              </p>
              {result.housing && (
                <p className="mt-3 leading-relaxed">
                  <SiteText>
                    {
                      "Pokud osvobození stojí na použití peněz na vlastní bydlení, zákon k tomu určuje lhůtu a oznámení finančnímu úřadu (§ 4b)."
                    }
                  </SiteText>
                </p>
              )}
              <Link to="/kontakt" className="btn btn-primary mt-6 h-auto">
                <SiteText>{"Propojím Vás s daňovým poradcem"}</SiteText>
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}
        </div>
        <p className="calc-hint">
          <SiteText>
            {
              "Výsledek je orientační a nenahrazuje daňové poradenství. Týká se fyzických osob a vychází z tohoto ustanovení:"
            }
          </SiteText>{" "}
          <a href={LAW_URL} target="_blank" rel="noopener noreferrer" className="underline">
            <SiteText>{"§ 4 zákona č. 586/1992 Sb."}</SiteText>
          </a>
        </p>
        {!shown && (
          <Link to="/kontakt" className="btn btn-outline mt-6 h-auto">
            <SiteText>{"Propojím Vás s daňovým poradcem"}</SiteText>
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
