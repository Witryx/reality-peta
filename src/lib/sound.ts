/**
 * Jemné zvuky rozhraní (tužka na papíře, cvaknutí dveří). Jsou vypnuté, dokud si je návštěvník
 * sám nezapne; volba se pamatuje v prohlížeči. Zvuk se syntetizuje – žádný soubor se nestahuje.
 */
const KEY = "ppr-zvuk";
let context: AudioContext | null = null;

export function soundEnabled() {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Soukromý režim bez úložiště: zvuk platí jen do zavření stránky.
  }
  if (on) playSound("open");
}

/** tick = přejetí přes místnost, open = otevření místnosti. Bez zapnutí neudělá nic. */
export function playSound(kind: "tick" | "open", force = false) {
  if (typeof window === "undefined" || (!force && !soundEnabled())) return;
  const Audio = window.AudioContext;
  if (!Audio) return;
  context ??= new Audio();
  const now = context.currentTime;
  const notes =
    kind === "tick"
      ? [[1400, 0, 0.03]]
      : [
          [520, 0, 0.09],
          [780, 0.07, 0.14],
        ];
  for (const [frequency = 0, delay = 0, length = 0] of notes) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(kind === "tick" ? 0.025 : 0.05, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + delay);
    oscillator.stop(now + delay + length);
  }
}
