import { useId, useState } from "react";
import { calcMortgage, type MortgageYear } from "@/lib/calculators";
import { DimensionLine } from "./Blueprint";
import { SiteText } from "./SiteText";

const czk = (value: number) => `${Math.round(value).toLocaleString("cs-CZ")} Kč`;
const num = (value: string) => (value.trim() ? Number(value.replace(",", ".")) : Number.NaN);

/** Graf jistina vs. úrok: dvě čáry, rozlišené barvou i čárkováním. */
function Chart({ series, titleId }: { series: MortgageYear[]; titleId: string }) {
  const years = series.at(-1)?.year ?? 1;
  const max = Math.max(series[0]?.balance ?? 0, series.at(-1)?.interestPaid ?? 0) || 1;
  const points = (pick: (row: MortgageYear) => number) =>
    series
      .map(
        (row) =>
          `${((row.year / years) * 100).toFixed(2)},${(49 - (pick(row) / max) * 48).toFixed(2)}`,
      )
      .join(" ");
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="none" role="img" aria-labelledby={titleId}>
      <title id={titleId}>
        <SiteText>{"Graf: zbývající jistina během splácení klesá, zaplacený úrok roste."}</SiteText>
      </title>
      <polyline className="calc-principal" points={points((row) => row.balance)} />
      <polyline className="calc-interest" points={points((row) => row.interestPaid)} />
    </svg>
  );
}

/** Orientační splátka hypotéky. Všechna čísla zadává návštěvník; úrok je jen příklad. */
export function MortgageCalculator({ price }: { price: number }) {
  const id = useId();
  const [values, setValues] = useState({
    price: String(price),
    ownFunds: String(Math.round(price * 0.2)),
    rate: "5",
    years: "30",
  });
  const result = calcMortgage({
    price: num(values.price),
    ownFunds: num(values.ownFunds),
    ratePct: num(values.rate),
    years: num(values.years),
  });
  const input = (name: keyof typeof values, extra: { max?: number; step?: number }) => (
    <input
      id={`${id}-${name}`}
      className="field"
      type="number"
      inputMode="decimal"
      min={0}
      {...extra}
      value={values[name]}
      onChange={(e) => setValues({ ...values, [name]: e.target.value })}
      aria-describedby={name === "rate" ? `${id}-rate-hint` : undefined}
    />
  );
  return (
    <section className="calc mt-14" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-3xl">
        <SiteText>{"Orientační splátka hypotéky"}</SiteText>
      </h2>
      <p className="mt-3 text-muted-foreground">
        <SiteText>
          {"Zadejte vlastní čísla. Výpočet je orientační a nenahrazuje nabídku banky."}
        </SiteText>
      </p>
      <div className="calc-sheet">
        <div className="calc-fields">
          <div>
            <label htmlFor={`${id}-price`}>
              <SiteText>{"Cena nemovitosti (Kč)"}</SiteText>
            </label>
            {input("price", { step: 10000 })}
          </div>
          <div>
            <label htmlFor={`${id}-ownFunds`}>
              <SiteText>{"Vlastní zdroje (Kč)"}</SiteText>
            </label>
            {input("ownFunds", { step: 10000 })}
          </div>
          <div>
            <label htmlFor={`${id}-rate`}>
              <SiteText>{"Úrok (% ročně)"}</SiteText>{" "}
              <span className="calc-example">
                <SiteText>{"příklad, ne nabídka"}</SiteText>
              </span>
            </label>
            {input("rate", { max: 30, step: 0.01 })}
            <p id={`${id}-rate-hint`} className="calc-hint">
              <SiteText>
                {"Předvyplněná sazba je jen příklad. Zadejte tu, kterou Vám nabídla banka."}
              </SiteText>
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-years`}>
              <SiteText>{"Splatnost (roky)"}</SiteText>
            </label>
            {input("years", { max: 40, step: 1 })}
          </div>
        </div>

        <div aria-live="polite">
          {result ? (
            <dl className="calc-results">
              <div className="calc-main">
                <dt className="bp-label">
                  <SiteText>{"Měsíční splátka"}</SiteText>
                </dt>
                <dd>{czk(result.monthly)}</dd>
              </div>
              <div>
                <dt className="bp-label">
                  <SiteText>{"Výše úvěru"}</SiteText>
                </dt>
                <dd>{czk(result.principal)}</dd>
              </div>
              <div>
                <dt className="bp-label">
                  <SiteText>{"Celkem zaplaceno"}</SiteText>
                </dt>
                <dd>{czk(result.totalPaid)}</dd>
              </div>
              <div>
                <dt className="bp-label">
                  <SiteText>{"Z toho úrok"}</SiteText>
                </dt>
                <dd>{czk(result.totalInterest)}</dd>
              </div>
            </dl>
          ) : (
            <p className="calc-empty">
              <SiteText>
                {
                  "Zadejte cenu vyšší než vlastní zdroje, úrok a splatnost v letech. Splátku pak uvidíte hned."
                }
              </SiteText>
            </p>
          )}
        </div>

        {result && (
          <figure className="calc-chart">
            <Chart series={result.series} titleId={`${id}-chart`} />
            <DimensionLine>
              <SiteText>{"Doba splácení"}</SiteText>
            </DimensionLine>
            <figcaption className="calc-legend">
              <span className="calc-key-principal">
                <SiteText>{"Zbývající jistina"}</SiteText>
              </span>
              <span className="calc-key-interest">
                <SiteText>{"Zaplacený úrok"}</SiteText>
              </span>
            </figcaption>
          </figure>
        )}
        <p className="calc-hint">
          <SiteText>
            {"Úrok je cena za půjčené peníze: čím déle splácíte, tím víc na něm bance zaplatíte."}
          </SiteText>
        </p>
      </div>
    </section>
  );
}
