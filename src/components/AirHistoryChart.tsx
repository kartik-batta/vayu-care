import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RefreshCw } from "lucide-react";
import type { AirQualityData, DailyHistoryPoint, LanguageCode } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { formatHourLabel, getAqiDescriptor } from "../lib/aqi";

interface AirHistoryChartProps {
  airQuality: AirQualityData | null;
  loading: boolean;
  onRefresh: () => void;
  language: LanguageCode;
  t: TranslationPack;
}

interface ChartRow extends DailyHistoryPoint {
  shortDate: string;
  fullDate: string;
}

function formatDayLabels(isoDate: string, language: LanguageCode): { shortDate: string; fullDate: string } {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return { shortDate: isoDate, fullDate: isoDate };
  const dateObj = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  const locale = language === "hi" ? "hi-IN" : language === "pa" ? "pa-IN" : "en-US";
  const shortDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dateObj);
  const fullDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dateObj);
  return { shortDate, fullDate };
}

interface TooltipPayloadItem {
  payload?: ChartRow;
}

function CustomHistoryTooltip({
  active,
  payload,
  language,
  t,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  language: LanguageCode;
  t: TranslationPack;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const row = payload[0].payload;
  const desc = getAqiDescriptor(row.avgAqi);

  return (
    <div className="rounded-xl border border-[var(--vc-border)] bg-[var(--vc-surface)] px-4 py-3 shadow-lg text-xs space-y-1.5 min-w-[200px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-[var(--vc-ink)]">{row.fullDate}</span>
        <span className={`font-semibold ${desc.textClass}`}>{desc.label[language]}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1 border-t border-[var(--vc-border)]">
        <span className="text-[var(--vc-ink-muted)]">{t.overview.avgAqiSeries}</span>
        <span className="text-right font-mono-tabular font-semibold text-[var(--vc-ink)]">{row.avgAqi}</span>
        <span className="text-[var(--vc-ink-muted)]">{t.overview.peakAqiSeries}</span>
        <span className="text-right font-mono-tabular font-semibold text-[var(--vc-ink)]">
          {row.maxAqi} ({formatHourLabel(row.peakHour)})
        </span>
        <span className="text-[var(--vc-ink-muted)]">Range (Min–Max)</span>
        <span className="text-right font-mono-tabular text-[var(--vc-ink)]">
          {row.minAqi} – {row.maxAqi}
        </span>
        <span className="text-[var(--vc-ink-muted)]">{t.overview.colAvgPm25}</span>
        <span className="text-right font-mono-tabular text-[var(--vc-ink)]">{row.avgPm25} µg/m³</span>
      </div>
    </div>
  );
}

export function AirHistoryChart({ airQuality, loading, onRefresh, language, t }: AirHistoryChartProps) {
  const rawHistory = airQuality?.history7d ?? [];

  if (loading && rawHistory.length === 0) {
    return (
      <div className="vc-surface p-6 sm:p-8 space-y-6">
        <h1 className="sr-only">{t.overview.historyTitle}</h1>
        <div className="h-7 w-72 rounded-lg bg-[var(--vc-surface-subtle)] animate-pulse" />
        <div className="h-[320px] w-full rounded-xl bg-[var(--vc-surface-subtle)] animate-pulse" />
      </div>
    );
  }

  if (rawHistory.length === 0) {
    return (
      <div className="vc-surface p-8 text-center space-y-4">
        <h1 className="sr-only">{t.overview.historyTitle}</h1>
        <p className="text-sm text-[var(--vc-ink-muted)]">{t.overview.historyEmpty}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="vc-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>
    );
  }

  const chartData: ChartRow[] = rawHistory.map((pt) => {
    const labels = formatDayLabels(pt.date, language);
    return {
      ...pt,
      shortDate: labels.shortDate,
      fullDate: labels.fullDate,
    };
  });

  const avg7d = Math.round(chartData.reduce((acc, d) => acc + d.avgAqi, 0) / chartData.length);
  const avgDesc = getAqiDescriptor(avg7d);

  const cleanest = chartData.reduce((best, d) => (d.avgAqi < best.avgAqi ? d : best), chartData[0]);
  const highest = chartData.reduce((worst, d) => (d.maxAqi > worst.maxAqi ? d : worst), chartData[0]);

  const firstHalf = chartData.slice(0, Math.max(1, Math.floor(chartData.length / 2)));
  const secondHalf = chartData.slice(Math.floor(chartData.length / 2));
  const firstAvg = firstHalf.reduce((s, d) => s + d.avgAqi, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((s, d) => s + d.avgAqi, 0) / secondHalf.length;
  const delta = Math.round(secondAvg - firstAvg);

  const trendLabel =
    delta <= -12
      ? t.overview.trendImproving
      : delta >= 12
        ? t.overview.trendWorsening
        : t.overview.trendSteady;

  const yMax = Math.max(160, Math.ceil((Math.max(...chartData.map((d) => d.maxAqi)) + 25) / 50) * 50);

  return (
    <div className="space-y-8">
      {/* 7-Day Seasonal Summary Strip */}
      <section className="vc-surface px-6 py-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--vc-border)]">
          <div className="sm:pr-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.sevenDayAvg}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">{avg7d}</span>
              <span className={`text-xs font-semibold ${avgDesc.textClass}`}>{avgDesc.label[language]}</span>
            </div>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.cleanestDay}</p>
            <p className="mt-1 text-lg font-semibold text-[var(--vc-ink)]">
              {cleanest.shortDate}{" "}
              <span className="font-mono-tabular text-sm font-medium text-emerald-700">AQI {cleanest.avgAqi}</span>
            </p>
          </div>
          <div className="pt-3 lg:pt-0 sm:px-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.highestSmogDay}</p>
            <p className="mt-1 text-lg font-semibold text-[var(--vc-ink)]">
              {highest.shortDate}{" "}
              <span className="font-mono-tabular text-sm font-medium text-rose-700">Peak {highest.maxAqi}</span>
            </p>
          </div>
          <div className="pt-3 lg:pt-0 sm:pl-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.weeklyTrend}</p>
            <p className="mt-1 text-sm font-medium text-[var(--vc-ink)] leading-snug">{trendLabel}</p>
          </div>
        </div>
      </section>

      {/* Recharts 7-Day Trend Chart */}
      <section className="vc-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-[var(--vc-ink-muted)]">
              {t.overview.historyLabel} · {airQuality?.location.name || "Your City"} · {airQuality?.source}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)]">
              {t.overview.historyTitle}
            </h1>
            <p className="text-sm text-[var(--vc-ink-muted)] max-w-2xl">{t.overview.historySubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--vc-ink-muted)] shrink-0">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 rounded-full bg-[var(--vc-accent)] inline-block" />
              <span>{t.overview.avgAqiSeries}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-700 inline-block" />
              <span>{t.overview.peakAqiSeries}</span>
            </span>
          </div>
        </div>

        <div className="w-full h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 14, right: 16, left: -10, bottom: 6 }}>
              <defs>
                <linearGradient id="historyAqiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--vc-accent)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--vc-accent)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="var(--vc-border)" />
              <XAxis
                dataKey="shortDate"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--vc-ink-muted)", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                domain={[0, yMax]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--vc-ink-muted)", fontSize: 12 }}
                width={44}
              />
              <Tooltip
                content={<CustomHistoryTooltip language={language} t={t} />}
                cursor={{ stroke: "var(--vc-border)", strokeWidth: 1.5 }}
              />
              <ReferenceLine
                y={100}
                stroke="#b45309"
                strokeOpacity={0.35}
                strokeDasharray="4 4"
              />
              <ReferenceLine
                y={150}
                stroke="#b91c1c"
                strokeOpacity={0.35}
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="avgAqi"
                name={t.overview.avgAqiSeries}
                stroke="var(--vc-accent)"
                strokeWidth={2.5}
                fill="url(#historyAqiGradient)"
                activeDot={{ r: 5, fill: "var(--vc-accent)", stroke: "#ffffff", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="maxAqi"
                name={t.overview.peakAqiSeries}
                stroke="#b45309"
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 3, fill: "#ffffff", stroke: "#b45309", strokeWidth: 2 }}
                activeDot={{ r: 5, fill: "#b45309", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-[var(--vc-ink-muted)]">
          Reference guides: <span className="font-mono-tabular text-[var(--vc-ink)]">AQI 100</span> (Moderate threshold) ·{" "}
          <span className="font-mono-tabular text-[var(--vc-ink)]">AQI 150</span> (Unhealthy winter smog threshold).
        </p>
      </section>

      {/* Compact Daily Breakdown Table (Tabular Numerals, No Dot Scatter) */}
      <section className="vc-surface p-6 sm:p-8 space-y-4">
        <h2 id="air-history-table-title" className="font-display text-lg sm:text-xl font-medium text-[var(--vc-ink)]">
          {t.overview.dailyBreakdownTitle}
        </h2>
        <div className="overflow-x-auto" role="region" aria-labelledby="air-history-table-title" tabIndex={0}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--vc-border)] text-xs text-[var(--vc-ink-muted)] text-left">
                <th className="py-2.5 pr-4 font-medium">{t.overview.colDate}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.overview.colAvgAqi}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.overview.colPeakAqi}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.overview.colAvgPm25}</th>
                <th className="py-2.5 pl-4 font-medium text-right">{t.overview.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--vc-border)]">
              {chartData
                .slice()
                .reverse()
                .map((row) => {
                  const desc = getAqiDescriptor(row.avgAqi);
                  return (
                    <tr key={row.date} className="hover:bg-[var(--vc-surface-subtle)]/50 transition-colors">
                      <td className="py-3 pr-4 font-medium text-[var(--vc-ink)] whitespace-nowrap">
                        {row.fullDate}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[var(--vc-ink)]">
                        {row.avgAqi}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--vc-ink-muted)]">
                        {row.maxAqi}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[var(--vc-ink-muted)]">
                        {row.avgPm25} µg/m³
                      </td>
                      <td className={`py-3 pl-4 text-right font-medium whitespace-nowrap ${desc.textClass}`}>
                        {desc.label[language]}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
