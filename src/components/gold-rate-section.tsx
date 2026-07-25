"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Gem, BarChart3, AlignLeft, Table2, Loader2 } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

interface KaratRate {
  karat: string;
  label: string;
  purity: string;
  rate: number;
  previous: number;
  change: number;
  changePercent: number;
}

interface GoldRatePoint {
  date: string;
  rate: number;
}

interface Snapshot {
  asOf: string;
  currency: string;
  unit: string;
  rates: KaratRate[];
  high: number;
  low: number;
  history: GoldRatePoint[];
  source: "live" | "fallback";
}

const formatInr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const formatNum = (n: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);

export function GoldRateSection() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"chart" | "table" | "text">("chart");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/gold-rate")
      .then((r) => r.json())
      .then((s: Snapshot) => {
        if (!cancelled) setData(s);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative overflow-hidden border-y border-border/30 bg-background-2/40 py-32">
      {/* Ambient gold glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.06)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_100%,rgba(201,169,97,0.04)_0%,transparent_50%)] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* ─── Header ─── */}
        <Reveal className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent/80">Live Market</p>
          <h2 className="mt-6 text-5xl md:text-6xl lg:text-7xl font-display font-light leading-none">
            Gold <span className="italic text-accent">Rates</span>
          </h2>
          <p className="mt-7 max-w-xl mx-auto text-sm md:text-base text-foreground/55 leading-relaxed">
            Transparent, today&rsquo;s gold pricing — per gram across purity grades.
            Updated every five minutes.
          </p>
          {data && (
            <p className="mt-6 inline-flex items-center gap-2 border border-border/40 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-muted">
              <span className={cn("h-1.5 w-1.5 rounded-full", data.source === "live" ? "bg-emerald-400 animate-pulse" : "bg-accent/60")} />
              {data.source === "live" ? "Live · Indicative" : "Indicative · Demo Rates"}
              <span className="text-foreground/20">·</span>
              As of {new Date(data.asOf).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          )}
        </Reveal>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-24 text-muted">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-[11px] uppercase tracking-[0.3em]">Loading rates</span>
          </div>
        ) : !data ? (
          <div className="py-16 text-center text-muted text-sm">Rates temporarily unavailable.</div>
        ) : (
          <>
            {/* ─── Movers strip (high / low / change) ─── */}
            <Reveal className="mb-10">
              <div className="grid grid-cols-2 md:grid-cols-4 border border-border/40 bg-surface/15">
                {[
                  { label: "Today's High", value: formatInr(data.high), sub: "per gram · 24K" },
                  { label: "Today's Low", value: formatInr(data.low), sub: "per gram · 24K" },
                  {
                    label: "24K Today",
                    value: formatInr(data.rates[0].rate),
                    sub: `${data.rates[0].change >= 0 ? "▲" : "▼"} ${formatNum(Math.abs(data.rates[0].changePercent))}%`,
                    tone: data.rates[0].change >= 0 ? "up" : "down",
                  },
                  {
                    label: "Prev. Close",
                    value: formatInr(data.rates[0].previous),
                    sub: "per gram · 24K",
                  },
                ].map((m, i) => (
                  <div
                    key={m.label}
                    className={cn(
                      "border-border/40 py-7 px-6 text-center",
                      i < 3 && "border-r",
                      i < 2 && "border-b md:border-b-0"
                    )}
                  >
                    <p className="text-[9px] uppercase tracking-[0.32em] text-muted">{m.label}</p>
                    <p className={cn(
                      "mt-3 text-2xl md:text-3xl font-serif",
                      m.tone === "up" && "text-emerald-400/90",
                      m.tone === "down" && "text-rose-400/90",
                      !m.tone && "text-foreground"
                    )}>
                      {m.value}
                    </p>
                    <p className={cn(
                      "mt-1.5 text-[9px] uppercase tracking-[0.28em]",
                      m.tone === "up" && "text-emerald-400/60",
                      m.tone === "down" && "text-rose-400/60",
                      !m.tone && "text-muted"
                    )}>{m.sub}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* ─── Karat cards ─── */}
            <div className="grid gap-6 md:grid-cols-3">
              {data.rates.map((r, i) => {
                const up = r.change >= 0;
                const Tone = up ? TrendingUp : TrendingDown;
                return (
                  <Reveal key={r.karat} delay={(i + 1) as 1 | 2 | 3}>
                    <div className="group relative h-full border border-border/40 bg-surface/15 p-8 transition-all duration-500 hover:border-accent/30 hover:bg-surface/30 hover:shadow-[0_8px_40px_-12px_rgba(201,169,97,0.18)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Gem size={18} className="text-accent/70" />
                          <span className="text-xs uppercase tracking-[0.3em] text-foreground/80">{r.karat}</span>
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em]",
                          up ? "bg-emerald-500/10 text-emerald-400/90" : "bg-rose-500/10 text-rose-400/90"
                        )}>
                          <Tone size={11} />
                          {up ? "+" : "−"}{formatNum(Math.abs(r.changePercent))}%
                        </span>
                      </div>

                      <p className="mt-7 text-[9px] uppercase tracking-[0.32em] text-muted">{r.purity}</p>
                      <h3 className="mt-2 text-3xl md:text-4xl font-serif text-foreground">{formatInr(r.rate)}</h3>
                      <p className="mt-1.5 text-[10px] uppercase tracking-[0.28em] text-muted">per {data.unit}</p>

                      <div className="mt-6 flex items-center justify-between border-t border-border/40 pt-5 text-[11px]">
                        <span className="text-muted">Prev. Close</span>
                        <span className="text-foreground/70">{formatInr(r.previous)}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="text-muted">Day Change</span>
                        <span className={up ? "text-emerald-400/90" : "text-rose-400/90"}>
                          {up ? "+" : "−"}{formatInr(Math.abs(r.change))}
                        </span>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* ─── View toggle + 30-day history ─── */}
            <Reveal className="mt-16">
              <div className="border border-border/40 bg-surface/10 p-8 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.4em] text-accent/70">30-Day Trend</p>
                    <h3 className="mt-2 text-2xl md:text-3xl font-serif text-foreground">Purity 24K Historical</h3>
                  </div>
                  <div className="inline-flex border border-border/60 bg-background/60 p-1">
                    {([
                      { id: "chart", icon: BarChart3, label: "Chart" },
                      { id: "table", icon: Table2, label: "Table" },
                      { id: "text", icon: AlignLeft, label: "Text" },
                    ] as const).map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setView(v.id)}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-4 py-2 text-[10px] uppercase tracking-[0.24em] transition-colors",
                          view === v.id ? "bg-accent text-background" : "text-foreground/55 hover:text-foreground"
                        )}
                        aria-pressed={view === v.id}
                      >
                        <v.icon size={12} />
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {view === "chart" && <GoldChart history={data.history} />}
                {view === "table" && <GoldTable history={data.history} />}
                {view === "text" && <GoldText history={data.history} rates={data.rates} />}
              </div>
            </Reveal>

            <p className="mt-8 text-center text-[10px] uppercase tracking-[0.28em] text-muted/70">
              Rates are indicative & subject to intraday fluctuation. Final price confirmed at billing.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── Chart (SVG sparkline) ───────────────────────── */

function GoldChart({ history }: { history: GoldRatePoint[] }) {
  const W = 900;
  const H = 260;
  const PAD = 36;
  if (!history.length) return null;

  const min = Math.min(...history.map((h) => h.rate));
  const max = Math.max(...history.map((h) => h.rate));
  const span = Math.max(max - min, 1);
  const stepX = (W - PAD * 2) / (history.length - 1);

  const points = history.map((h, i) => {
    const x = PAD + i * stepX;
    const y = H - PAD - ((h.rate - min) / span) * (H - PAD * 2);
    return { x, y, ...h };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaD =
    `M ${PAD} ${H - PAD} ` +
    points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
    ` L ${(W - PAD).toFixed(1)} ${H - PAD} Z`;

  const highIdx = history.findIndex((h) => h.rate === max);
  const lowIdx = history.findIndex((h) => h.rate === min);
  const high = points[highIdx];
  const low = points[lowIdx];

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto" preserveAspectRatio="none">
        <defs>
          <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(201,169,97,0.32)" />
            <stop offset="100%" stopColor="rgba(201,169,97,0)" />
          </linearGradient>
          <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8a7349" />
            <stop offset="50%" stopColor="#c9a961" />
            <stop offset="100%" stopColor="#d9bf85" />
          </linearGradient>
        </defs>

        {/* Horizontal guide lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = PAD + t * (H - PAD * 2);
          const v = Math.round(max - t * span);
          return (
            <g key={t}>
              <line x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="2 5" />
              <text x={8} y={y + 3} fill="rgba(245,241,232,0.3)" fontSize="10" fontFamily="monospace">
                {formatInr(v)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill="url(#goldFill)" />

        {/* Line */}
        <path d={pathD} fill="none" stroke="url(#goldLine)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* High marker */}
        <g>
          <circle cx={high.x} cy={high.y} r="4.5" fill="#6ee7b7" stroke="#0c0a08" strokeWidth="2" />
          <text x={high.x} y={high.y - 12} fill="#6ee7b7" fontSize="10" textAnchor="middle">
            High {formatInr(high.rate)}
          </text>
        </g>
        {/* Low marker */}
        <g>
          <circle cx={low.x} cy={low.y} r="4.5" fill="#fb7185" stroke="#0c0a08" strokeWidth="2" />
          <text x={low.x} y={low.y + 20} fill="#fb7185" fontSize="10" textAnchor="middle">
            Low {formatInr(low.rate)}
          </text>
        </g>

        {/* X-axis labels (every 5th) */}
        {points.filter((_, i) => i % 5 === 0 || i === points.length - 1).map((p) => (
          <text key={p.date} x={p.x} y={H - 10} fill="rgba(245,241,232,0.3)" fontSize="9" textAnchor="middle">
            {new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </text>
        ))}
      </svg>
    </div>
  );
}

/* ───────────────────────── Table view ───────────────────────── */

function GoldTable({ history }: { history: GoldRatePoint[] }) {
  const rows = [...history].reverse();
  return (
    <div className="max-h-[360px] overflow-y-auto no-scrollbar border border-border/40">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface/95 backdrop-blur">
          <tr className="text-left text-[10px] uppercase tracking-[0.28em] text-muted">
            <th className="px-6 py-4 font-normal">Date</th>
            <th className="px-6 py-4 font-normal text-right">24K Rate</th>
            <th className="px-6 py-4 font-normal text-right">Change</th>
            <th className="px-6 py-4 font-normal text-right">% Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p, i) => {
            const prev = rows[i + 1]?.rate;
            const change = prev ? p.rate - prev : 0;
            const pct = prev ? (change / prev) * 100 : 0;
            const up = change >= 0;
            return (
              <tr key={p.date} className="border-t border-border/30 hover:bg-surface/40 transition-colors">
                <td className="px-6 py-3.5 text-foreground/70">
                  {new Date(p.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-6 py-3.5 text-right font-serif text-foreground">{formatInr(p.rate)}</td>
                <td className={cn("px-6 py-3.5 text-right tabular-nums", up ? "text-emerald-400/80" : "text-rose-400/80")}>
                  {prev ? `${up ? "+" : "−"}${formatInr(Math.abs(change))}` : "—"}
                </td>
                <td className={cn("px-6 py-3.5 text-right tabular-nums", up ? "text-emerald-400/80" : "text-rose-400/80")}>
                  {prev ? `${up ? "+" : "−"}${formatNum(Math.abs(pct))}%` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────────────────── Textual summary ───────────────────────── */

function GoldText({ history, rates }: { history: GoldRatePoint[]; rates: KaratRate[] }) {
  const latest = history[history.length - 1];
  const prev = history[history.length - 2];
  const high = Math.max(...history.map((h) => h.rate));
  const low = Math.min(...history.map((h) => h.rate));
  const week = history.slice(-7);
  const weekStart = week[0].rate;
  const weekEnd = week[week.length - 1].rate;
  const weekChange = ((weekEnd - weekStart) / weekStart) * 100;

  return (
    <div className="prose-invert max-w-3xl space-y-6 text-sm leading-relaxed text-foreground/70">
      <p>
        As of <span className="text-foreground">{new Date(latest.date).toLocaleDateString("en-IN", { dateStyle: "full" })}</span>,
        the indicative price for 24 karat (99.9% pure) gold stood at{" "}
        <span className="font-serif text-accent">{formatInr(latest.rate)} per gram</span>
        {prev ? <> versus {formatInr(prev.rate)} the prior session — a
        {" "}<span className={latest.rate >= prev.rate ? "text-emerald-400/90" : "text-rose-400/90"}>
          {latest.rate >= prev.rate ? "gain" : "decline"} of {formatInr(Math.abs(latest.rate - prev.rate))}
        </span>.</> : "."}
      </p>

      <p>
        Over the trailing 30 days, 24K gold traded in a band between{" "}
        <span className="text-rose-400/90 font-serif">{formatInr(low)}</span> (low) and{" "}
        <span className="text-emerald-400/90 font-serif">{formatInr(high)}</span> (high) per
        gram — a range of <span className="text-foreground">{formatInr(high - low)}</span>.
        The 7-day momentum{" "}
        <span className={weekChange >= 0 ? "text-emerald-400/90" : "text-rose-400/90"}>
          {weekChange >= 0 ? "rose" : "fell"} {formatNum(Math.abs(weekChange))}%
        </span>.
      </p>

      <p>Translated across purity grades for the latest session:</p>
      <ul className="ml-4 space-y-2">
        {rates.map((r) => (
          <li key={r.karat}>
            <span className="text-foreground">{r.label} ({r.purity}):</span>{" "}
            <span className="font-serif text-accent">{formatInr(r.rate)}/g</span>
            {" — "}
            <span className={r.change >= 0 ? "text-emerald-400/80" : "text-rose-400/80"}>
              {r.change >= 0 ? "+" : "−"}{formatInr(Math.abs(r.change))} ({r.change >= 0 ? "+" : "−"}{formatNum(Math.abs(r.changePercent))}%)
            </span>{" "}
            vs previous close.
          </li>
        ))}
      </ul>

      <p className="text-muted text-xs italic">
        Note: Prices are indicative, exclude making charges & GST, and are
        settled at final billing. Tokens may revalidate up to 5 minutes.
      </p>
    </div>
  );
}
