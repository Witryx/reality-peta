import { describe, expect, it } from "vitest";
import { calcMortgage, saleTaxOutcome, type SaleTaxInput } from "./calculators";

describe("calcMortgage", () => {
  it("počítá anuitní splátku", () => {
    // 4 000 000 Kč, 5 % p. a., 30 let → učebnicová anuita 21 472,86 Kč.
    const r = calcMortgage({ price: 5_000_000, ownFunds: 1_000_000, ratePct: 5, years: 30 });
    expect(r).not.toBeNull();
    expect(r!.principal).toBe(4_000_000);
    expect(r!.monthly).toBeCloseTo(21_472.86, 1);
    expect(r!.totalPaid).toBeCloseTo(r!.monthly * 360, 6);
    expect(r!.totalInterest).toBeCloseTo(r!.totalPaid - 4_000_000, 6);
  });

  it("vrací roční řadu od plné jistiny po nulu", () => {
    const r = calcMortgage({ price: 3_000_000, ownFunds: 600_000, ratePct: 4.5, years: 20 })!;
    expect(r.series).toHaveLength(21);
    expect(r.series[0]).toEqual({ year: 0, balance: 2_400_000, interestPaid: 0 });
    const last = r.series.at(-1)!;
    expect(last.year).toBe(20);
    expect(last.balance).toBeCloseTo(0, 2);
    expect(last.interestPaid).toBeCloseTo(r.totalInterest, 2);
    for (let i = 1; i < r.series.length; i++) {
      expect(r.series[i]!.balance).toBeLessThan(r.series[i - 1]!.balance);
      expect(r.series[i]!.interestPaid).toBeGreaterThan(r.series[i - 1]!.interestPaid);
    }
  });

  it("zvládne nulový úrok", () => {
    const r = calcMortgage({ price: 1_200_000, ownFunds: 0, ratePct: 0, years: 10 })!;
    expect(r.monthly).toBe(10_000);
    expect(r.totalInterest).toBe(0);
    expect(r.series.at(-1)!.balance).toBeCloseTo(0, 6);
  });

  it("odmítne vstupy, ze kterých úvěr nevychází", () => {
    const ok = { price: 2_000_000, ownFunds: 400_000, ratePct: 5, years: 25 };
    expect(calcMortgage({ ...ok, price: 0 })).toBeNull();
    expect(calcMortgage({ ...ok, price: -1 })).toBeNull();
    expect(calcMortgage({ ...ok, ownFunds: -1 })).toBeNull();
    expect(calcMortgage({ ...ok, ownFunds: 2_000_000 })).toBeNull();
    expect(calcMortgage({ ...ok, ownFunds: 2_500_000 })).toBeNull();
    expect(calcMortgage({ ...ok, ratePct: -1 })).toBeNull();
    expect(calcMortgage({ ...ok, years: 0 })).toBeNull();
    expect(calcMortgage({ ...ok, years: -5 })).toBeNull();
    expect(calcMortgage({ ...ok, years: Number.NaN })).toBeNull();
    expect(calcMortgage({ ...ok, ratePct: Number.POSITIVE_INFINITY })).toBeNull();
  });
});

describe("saleTaxOutcome", () => {
  // Výchozí případ: jiná nemovitost než vlastní bydlení, nabytá po 1. 1. 2021, držená 3 roky.
  const base: SaleTaxInput = {
    businessAssets: "no",
    futureContract: "no",
    home: false,
    livedTwoYears: false,
    acquiredBefore2021: false,
    yearsOwned: 3,
    inherited: "no",
    deceasedYears: 0,
    proceedsForHousing: "no",
  };
  const outcome = (patch: Partial<SaleTaxInput>) => saleTaxOutcome({ ...base, ...patch });

  it("obchodní majetek a smlouva o budoucím prodeji → vždy posoudit", () => {
    expect(outcome({ businessAssets: "yes", home: true, livedTwoYears: true })).toBe("assess");
    expect(outcome({ businessAssets: "unsure", yearsOwned: 20 })).toBe("assess");
    expect(outcome({ futureContract: "yes", yearsOwned: 20 })).toBe("assess");
    expect(outcome({ futureContract: "unsure" })).toBe("assess");
  });

  it("bydliště 2 roky před prodejem → pravděpodobně osvobozeno", () => {
    expect(outcome({ home: true, livedTwoYears: true })).toBe("exempt");
    // Dva roky bydliště bez „home“ nestačí (chata, pronajímaný byt).
    expect(outcome({ home: false, livedTwoYears: true })).toBe("not_exempt");
  });

  it("kratší bydliště + peníze na vlastní bydlení → pravděpodobně osvobozeno", () => {
    expect(outcome({ home: true, proceedsForHousing: "yes" })).toBe("exempt");
    expect(outcome({ home: true, proceedsForHousing: "unsure" })).toBe("assess");
    expect(outcome({ home: true, proceedsForHousing: "no" })).toBe("not_exempt");
  });

  it("časový test 10 let pro nabytí od 1. 1. 2021", () => {
    expect(outcome({ yearsOwned: 11 })).toBe("exempt");
    expect(outcome({ yearsOwned: 10 })).toBe("assess");
    expect(outcome({ yearsOwned: 9 })).toBe("not_exempt");
    expect(outcome({ yearsOwned: 9, proceedsForHousing: "yes" })).toBe("exempt");
  });

  it("časový test 5 let pro nabytí před rokem 2021, jinak posoudit", () => {
    expect(outcome({ acquiredBefore2021: true, yearsOwned: 6 })).toBe("exempt");
    expect(outcome({ acquiredBefore2021: true, yearsOwned: 5 })).toBe("assess");
    expect(outcome({ acquiredBefore2021: true, yearsOwned: 2, proceedsForHousing: "yes" })).toBe(
      "assess",
    );
  });

  it("dědění v řadě přímé nebo po manželovi započítá dobu zůstavitele", () => {
    expect(outcome({ inherited: "direct", yearsOwned: 2, deceasedYears: 9 })).toBe("exempt");
    expect(outcome({ inherited: "direct", yearsOwned: 2, deceasedYears: 5 })).toBe("not_exempt");
    // Jiný zůstavitel: doba se nezapočítá.
    expect(outcome({ inherited: "other", yearsOwned: 2, deceasedYears: 30 })).toBe("not_exempt");
    expect(outcome({ inherited: "direct", yearsOwned: 2, deceasedYears: Number.NaN })).toBe(
      "assess",
    );
  });

  it("nesmyslné roky → posoudit", () => {
    expect(outcome({ yearsOwned: Number.NaN })).toBe("assess");
    expect(outcome({ yearsOwned: -1 })).toBe("assess");
    expect(outcome({ inherited: "direct", deceasedYears: -3 })).toBe("assess");
  });
});
