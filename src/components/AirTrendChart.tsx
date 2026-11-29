import { useState } from "react";
import type { HourlyPoint, LanguageCode } from "../types";
import { formatHourLabel, getAqiDescriptor } from "../lib/aqi";

interface AirTrendChartProps {
  hourly: HourlyPoint[];
  bestWindowHour: string;
  language: LanguageCode;
}

export function AirTrendChart({ hourly, bestWindowHour, language }: AirTrendChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  if (!hourly.length) {
    return (
      <div className="h-44 flex items-center justify-center text-sm text-[var(--vc-ink-muted)]">
        Forecast data unavailable.
      </div>
    );
  }

  const maxAqi = Math.max(150, ...hourly.map((h) => h.aqi)) * 1.12;
  const width = 760;
  const height = 186;
  const padX = 28;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const points = hourly.map((h, idx) => {
    const x = padX + (idx / Math.max(1, hourly.length - 1)) * plotW;
    const y = padTop + plotH - (h.aqi / maxAqi) * plotH;
    return { x, y, ...h };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const bestIdx = hourly.findIndex((h) => h.time === bestWindowHour);
  const active = points[Math.min(selectedIndex, points.length - 1)];
  const activeDesc = getAqiDescriptor(active.aqi);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
          <span className="font-mono-tabular font-semibold text-[var(--vc-ink)]">
            {formatHourLabel(active.time)}
          </span>
          <span className="text-[var(--vc-ink-muted)]" aria-hidden="true">·</span>
          <span className={`font-semibold ${activeDesc.textClass}`}>
            AQI <span className="font-mono-tabular">{active.aqi}</span> ({activeDesc.label[language]})
          </span>
          <span className="text-[var(--vc-ink-muted)]" aria-hidden="true">·</span>
          <span className="text-[var(--vc-ink-muted)]">
            PM2.5 <span className="font-mono-tabular text-[var(--vc-ink)]">{active.pm25}</span> µg/m³
          </span>
          <span className="text-[var(--vc-ink-muted)] hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-[var(--vc-ink-muted)] hidden sm:inline">
            <span className="font-mono-tabular text-[var(--vc-ink)]">{Math.round(active.tempC)}°C</span> / {Math.round(active.windKmh)} km/h
          </span>
        </div>
        <span className="text-xs text-[var(--vc-ink-muted)]">
          {language === "hi"
            ? "किसी भी घंटे पर टैप करें"
            : language === "pa"
              ? "ਕਿਸੇ ਵੀ ਘੰਟੇ ਤੇ ਟੈਪ ਕਰੋ"
              : "Hover or tap any hour"}
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[520px] h-auto select-none"
          role="img"
          aria-label="24-hour Air Quality Index forecast chart"
        >
          <defs>
            <linearGradient id="aqiAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--vc-accent)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--vc-accent)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const val = Math.round(maxAqi * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="var(--vc-border)"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--vc-ink-muted)"
                  className="font-mono-tabular"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Highlight safest 2-hour window */}
          {bestIdx >= 0 && (
            <rect
              x={Math.max(padX, points[bestIdx].x - 18)}
              y={padTop}
              width={Math.min(width - padX - Math.max(padX, points[bestIdx].x - 18), 64)}
              height={plotH}
              rx={8}
              fill="#15803d"
              fillOpacity="0.11"
            />
          )}

          {/* Area & trend curve */}
          <path d={areaPath} fill="url(#aqiAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="var(--vc-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive hit points & hour labels */}
          {points.map((p, idx) => {
            const isSelected = idx === selectedIndex;
            const isBest = idx === bestIdx;
            const showTick = idx % 3 === 0 || idx === points.length - 1;
            const desc = getAqiDescriptor(p.aqi);
            return (
              <g
                key={p.time}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => setSelectedIndex(idx)}
              >
                <rect
                  x={p.x - plotW / (points.length * 2)}
                  y={padTop}
                  width={plotW / points.length}
                  height={plotH + 22}
                  fill="transparent"
                />
                {isSelected && (
                  <line
                    x1={p.x}
                    y1={padTop}
                    x2={p.x}
                    y2={padTop + plotH}
                    stroke="var(--vc-ink)"
                    strokeOpacity="0.18"
                    strokeWidth="1.5"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 5.5 : isBest ? 4 : 2.5}
                  fill={isSelected ? desc.barColor : isBest ? "#15803d" : "var(--vc-surface)"}
                  stroke={isSelected ? "#ffffff" : desc.barColor}
                  strokeWidth={isSelected ? 2 : 1.75}
                />
                {showTick && (
                  <text
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={isSelected ? "var(--vc-ink)" : "var(--vc-ink-muted)"}
                    fontWeight={isSelected ? "600" : "400"}
                    className="font-mono-tabular"
                  >
                    {formatHourLabel(p.time).replace(":00 ", "")}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
