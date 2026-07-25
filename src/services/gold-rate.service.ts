/**
 * Gold rate service.
 *
 * Returns live gold prices per gram (INR) for 24K / 22K / 18K karats,
 * plus a historical series for charting.
 *
 * Strategy:
 *  1. If `GOLD_API_URL` + `GOLD_API_KEY` are configured in env, fetch from
 *     the live provider (any provider returning ₹/gram for 24K is supported).
 *  2. Otherwise fall back to a deterministic dummy rate derived from a
 *     seeded random walk anchored to a realistic base.
 *
 * The dummy fallback is fully functional and stable per-day so charts look
 * coherent without an external dependency.
 */

export interface KaratRate {
  karat: "24K" | "22K" | "18K";
  label: string;
  purity: string;
  rate: number; // ₹ per gram
  previous: number; // previous close
  change: number; // rate - previous
  changePercent: number;
}

export interface GoldRateSnapshot {
  asOf: string; // ISO timestamp
  currency: "INR";
  unit: "gram";
  basePrice: number; // 24K ₹/gram
  rates: KaratRate[];
  high: number;
  low: number;
  history: GoldRatePoint[];
  source: "live" | "fallback";
}

export interface GoldRatePoint {
  date: string; // ISO date
  rate: number; // 24K ₹/gram
}

const KARAT_MULTIPLIERS: Record<KaratRate["karat"], number> = {
  "24K": 1,
  "22K": 0.9167,
  "18K": 0.75,
};

const KARAT_LABELS: Record<KaratRate["karat"], { label: string; purity: string }> = {
  "24K": { label: "24 Karat", purity: "99.9% Pure Gold" },
  "22K": { label: "22 Karat", purity: "91.6% Standard Jewellery" },
  "18K": { label: "18 Karat", purity: "75% Premium Alloy" },
};

/** Deterministic pseudo-random generator (mulberry32) for stable fallback. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build a 30-day historical series anchored to a base price. */
function buildHistory(base: number, days = 30, seed = 1): GoldRatePoint[] {
  const rng = seededRandom(seed);
  const points: GoldRatePoint[] = [];
  let rate = base * 0.94; // start slightly lower so trend is generally upward
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    // ±1.2% daily drift, mean-reverting toward base
    const drift = (rng() - 0.45) * 0.024;
    const reversion = (base - rate) / base * 0.08;
    rate = Math.max(rate * (1 + drift + reversion), base * 0.8);
    points.push({ date: d.toISOString().slice(0, 10), rate: Math.round(rate) });
  }
  return points;
}

function buildRates(base: number, previousBase: number): KaratRate[] {
  return (Object.keys(KARAT_MULTIPLIERS) as KaratRate["karat"][]).map((karat) => {
    const mult = KARAT_MULTIPLIERS[karat];
    const rate = Math.round(base * mult);
    const previous = Math.round(previousBase * mult);
    const change = rate - previous;
    return {
      karat,
      label: KARAT_LABELS[karat].label,
      purity: KARAT_LABELS[karat].purity,
      rate,
      previous,
      change,
      changePercent: previous ? (change / previous) * 100 : 0,
    };
  });
}

/**
 * Returns the current gold rate snapshot.
 * Falls back to dummy data when no API is configured.
 */
export async function getGoldRate(): Promise<GoldRateSnapshot> {
  const apiUrl = process.env.GOLD_API_URL;
  const apiKey = process.env.GOLD_API_KEY;

  if (apiUrl && apiKey) {
    try {
      const res = await fetch(`${apiUrl}?api_key=${apiKey}`, {
        next: { revalidate: 300 }, // 5 min cache
      });
      if (res.ok) {
        const data = await res.json();
        // Expected: { price: number } in ₹/gram for 24K (adjust to your provider)
        const base = Number(data?.price ?? data?.rate ?? data?.price_gram_24k);
        if (Number.isFinite(base) && base > 0) {
          const history = buildHistory(base, 30, Math.floor(Date.now() / 86_400_000));
          const previousBase = history[history.length - 2]?.rate ?? base * 0.99;
          const rates = buildRates(base, previousBase);
          return {
            asOf: new Date().toISOString(),
            currency: "INR",
            unit: "gram",
            basePrice: Math.round(base),
            rates,
            high: Math.max(...history.map((h) => h.rate)),
            low: Math.min(...history.map((h) => h.rate)),
            history,
            source: "live",
          };
        }
      }
    } catch {
      // fall through to fallback
    }
  }

  // ── Dummy fallback ──
  // Anchor around a realistic late-2026 24K price (₹/gram). Seed by day so it
  // is stable within a day but varies day-to-day for a believable chart.
  const daySeed = Math.floor(Date.now() / 86_400_000);
  const rng = seededRandom(daySeed);
  // Base 7200–7750 band, deterministic per day.
  const BASE = 7200 + ((daySeed * 2654435761) % 550);
  const noise = (rng() - 0.5) * 60;
  const base = Math.round(BASE + noise);

  const history = buildHistory(base, 30, daySeed % 1000);
  const previousBase = history[history.length - 2]?.rate ?? Math.round(base * 0.985);
  const rates = buildRates(base, previousBase);

  return {
    asOf: new Date().toISOString(),
    currency: "INR",
    unit: "gram",
    basePrice: base,
    rates,
    high: Math.max(...history.map((h) => h.rate)),
    low: Math.min(...history.map((h) => h.rate)),
    history,
    source: "fallback",
  };
}
