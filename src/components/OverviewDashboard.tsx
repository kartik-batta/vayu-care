import { lazy, Suspense, useState } from "react";
import { ArrowRight, Check, Plus, RefreshCw, Trash2, Wind } from "lucide-react";
import type { AirQualityData, ChecklistItem, FamilyProfile, LanguageCode, NavSection } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { formatForecastDateTime, formatHourLabel, getAqiDescriptor, getLowerExposureHour, getRoutineSnapshot } from "../lib/aqi";
import { AirTrendChart } from "./AirTrendChart";
import HERO_IMAGE from "../assets/images/hero_calm_sanctuary_1795286216025.webp";

const AirHistoryChart = lazy(() =>
  import("./AirHistoryChart").then(({ AirHistoryChart }) => ({ default: AirHistoryChart }))
);

interface OverviewDashboardProps {
  airQuality: AirQualityData | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  checklist: ChecklistItem[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, category?: ChecklistItem["category"]) => void;
  onDeleteTask: (id: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewDashboard({
  airQuality,
  loading,
  error,
  onRefresh,
  profile,
  language,
  t,
  checklist,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onNavigate,
}: OverviewDashboardProps) {
  const [overviewTab, setOverviewTab] = useState<"today" | "history">("today");
  const [newTaskText, setNewTaskText] = useState("");
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const aqi = airQuality?.current.aqi ?? 0;
  const descriptor = getAqiDescriptor(aqi);
  const lowerExposureHour = getLowerExposureHour(airQuality);
  const improvingSoon = airQuality?.forecast.improvingSoon &&
    airQuality.forecast.hourly.slice(1, 7).some((hour) => hour === lowerExposureHour);
  const routine = getRoutineSnapshot(airQuality, profile, language);
  const completedCount = checklist.filter((item) => item.completed).length;

  const isDataMode = profile.experienceStyle === "data";
  const isMinimalMode = profile.experienceStyle === "minimal";

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskText.trim();
    if (!cleaned) return;
    onAddTask(cleaned, "indoor");
    setNewTaskText("");
  };

  if (error && !airQuality) {
    return (
      <div className="vc-surface p-8 text-center space-y-4">
        <p role="alert" className="text-base font-medium text-[var(--vc-ink)]">{error}</p>
        <button
          onClick={onRefresh}
          className="vc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" />
          Retry air quality estimates
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview Sub-View Segmented Tabs: Today vs 7-Day History */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Overview sections"
          className="inline-flex items-center p-1 rounded-xl bg-[var(--vc-surface-subtle)] border border-[var(--vc-border)]"
        >
          <button
            type="button"
            aria-pressed={overviewTab === "today"}
            onClick={() => setOverviewTab("today")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
              overviewTab === "today"
                ? "bg-white text-[var(--vc-ink)] shadow-xs"
                : "text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
            }`}
          >
            {t.overview.tabToday}
          </button>
          <button
            type="button"
            aria-pressed={overviewTab === "history"}
            onClick={() => setOverviewTab("history")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
              overviewTab === "history"
                ? "bg-white text-[var(--vc-ink)] shadow-xs"
                : "text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
            }`}
          >
            {t.overview.tabHistory}
          </button>
        </div>

        {airQuality && (
          <p className="text-xs text-[var(--vc-ink-muted)]">
            {overviewTab === "history" ? t.overview.historyLabel : t.utility.liveDataLabel} ·{" "}
            <span className="font-medium text-[var(--vc-ink)]">{airQuality.location.name}</span>
          </p>
        )}
      </div>

      {overviewTab === "history" ? (
        <Suspense fallback={<p role="status" className="vc-surface p-6">{t.utility.loading}</p>}>
          <AirHistoryChart
            airQuality={airQuality}
            loading={loading}
            onRefresh={onRefresh}
            language={language}
            t={t}
          />
        </Suspense>
      ) : (
        <>
      {/* Calm, Supportive Alert Banner when Smog is Unhealthy or Improving */}
      {airQuality && (airQuality.current.aqi > 150 || improvingSoon) && (
        <div
          className={`rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            airQuality.current.aqi > 150 ? descriptor.softBg : "bg-emerald-50/80 border-emerald-200/80"
          }`}
        >
          <div className="space-y-1">
            <p className={`text-sm font-semibold ${airQuality.current.aqi > 150 ? descriptor.textClass : "text-emerald-800"}`}>
              {airQuality.current.aqi > 150 ? t.overview.alertHighTitle : t.overview.alertImprovingTitle}
            </p>
            <p className="text-sm text-[var(--vc-ink-muted)] leading-relaxed">
              {airQuality.current.aqi > 150
                ? descriptor.nextStep[language]
                : `${t.overview.safestWindow}: ${formatForecastDateTime(lowerExposureHour?.time ?? "", language)} (${t.utility.forecastLabel} AQI ${lowerExposureHour?.aqi})`}
            </p>
          </div>
          <button
            onClick={() => onNavigate("routines")}
            className="self-start sm:self-center text-sm font-medium text-[var(--vc-ink)] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>{t.overview.openRoutines}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Hero Anchor — AirWatch Clarity Meets Calm Editorial Sanctuary */}
      <section className="vc-surface overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Primary Atmospheric Readout */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--vc-ink-muted)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{t.utility.liveDataLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[var(--vc-ink)]">
                    {airQuality
                      ? `${airQuality.location.name}${airQuality.location.country ? `, ${airQuality.location.country}` : ""}`
                      : "Loading location..."}
                  </span>
                  {airQuality && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {t.utility.updatedAt} {formatHourLabel(airQuality.measuredAt)}
                      </span>
                    </>
                  )}
                </div>
                <button
                  onClick={onRefresh}
                  disabled={loading}
                  aria-label="Refresh air quality"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)] transition-colors min-h-[36px] px-2 rounded-lg"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  <span className="whitespace-nowrap">Refresh</span>
                </button>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--vc-ink)] text-balance max-w-xl">
                {t.overview.heroQuestion}
              </h1>

              {/* Dominant AQI Number + Explicit Text Status */}
              {loading && !airQuality ? (
                <div className="h-24 w-64 rounded-xl bg-[var(--vc-surface-subtle)] animate-pulse" />
              ) : (
                <div className="flex flex-wrap items-end gap-x-6 gap-y-3 pt-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tabular text-6xl sm:text-7xl font-semibold tracking-tight leading-none text-[var(--vc-ink)]">
                      {aqi}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-[var(--vc-ink-muted)]">US AQI</p>
                      <p className={`text-base sm:text-lg font-semibold ${descriptor.textClass}`}>
                        {descriptor.label[language]}
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-full sm:w-48 rounded-full bg-[var(--vc-surface-subtle)] overflow-hidden self-center">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(6, (aqi / 350) * 100))}%`,
                        backgroundColor: descriptor.barColor,
                      }}
                    />
                  </div>
                </div>
              )}

              <p className="text-[15px] leading-relaxed text-[var(--vc-ink-muted)] max-w-2xl">
                {descriptor.meaning[language]}
              </p>
            </div>

            {/* Actionable Next Step Strip */}
            <div className="pt-5 border-t border-[var(--vc-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[var(--vc-ink-muted)]">
                  {t.utility.aiGuidanceLabel} · {t.personalize.personas[profile.persona].title}
                </p>
                <p className="text-sm font-medium text-[var(--vc-ink)]">
                  {descriptor.nextStep[language]}
                </p>
              </div>
              <button
                onClick={() => onNavigate("coach")}
                className="vc-btn-primary px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 self-start sm:self-center min-h-[44px]"
              >
                {t.nav.coach}
              </button>
            </div>
          </div>

          {/* Right: Calm Editorial Sanctuary Image with Measured Scrim & Weather Overlay */}
          {!isMinimalMode && (
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-900 overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  width={1376}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  alt="Calm modern family living room with sealed windows and an air purifier during winter morning"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover lg:absolute lg:inset-0"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-800 flex items-center justify-center p-6">
                  <Wind className="w-12 h-12 text-white/30" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/10" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/75">{t.overview.safestWindow}</p>
                    <p className="text-lg font-semibold font-mono-tabular">
                      {lowerExposureHour ? formatForecastDateTime(lowerExposureHour.time, language) : t.overview.noLowerExposureHour}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/75">{t.utility.forecastLabel}</p>
                    <p className="text-lg font-semibold font-mono-tabular">
                      AQI {lowerExposureHour?.aqi ?? "--"}
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
                  <span className="font-mono-tabular">
                    {airQuality ? `${airQuality.weather.tempC}°C` : "--"} · {airQuality ? `${airQuality.weather.humidity}% RH` : "--"} · {airQuality ? `${airQuality.weather.windKmh} km/h` : "--"}
                  </span>
                  <span>
                    {airQuality?.weather.inversionRisk === "high"
                      ? t.overview.inversionHigh
                      : airQuality?.weather.inversionRisk === "moderate"
                        ? t.overview.inversionModerate
                        : t.overview.inversionLow}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width Key Pollutant & Weather Strip (No Nested Cards) */}
      <section className="vc-surface px-6 py-5">
        <div
          className={`grid gap-y-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--vc-border)] ${
            isDataMode ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          <div className="sm:pr-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">PM2.5 Fine Particles</p>
            <p className="mt-1 text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
              {airQuality?.current.pm25 ?? "--"}
              <span className="ml-1 text-xs font-normal text-[var(--vc-ink-muted)]">µg/m³</span>
            </p>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">PM10 Coarse Dust</p>
            <p className="mt-1 text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
              {airQuality?.current.pm10 ?? "--"}
              <span className="ml-1 text-xs font-normal text-[var(--vc-ink-muted)]">µg/m³</span>
            </p>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">NO₂ Traffic Gas</p>
            <p className="mt-1 text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
              {airQuality?.current.no2 ?? "--"}
              <span className="ml-1 text-xs font-normal text-[var(--vc-ink-muted)]">µg/m³</span>
            </p>
          </div>
          <div className="pt-3 sm:pt-0 sm:pl-5">
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.peakSmog}</p>
            <p className="mt-1 text-xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
              {airQuality?.forecast.hourly.length ? formatForecastDateTime(airQuality.forecast.peakHour, language) : "--"}
              <span className="ml-1.5 text-xs font-normal text-[var(--vc-ink-muted)]">
                AQI {airQuality?.forecast.hourly.length ? airQuality.forecast.peakAqi : "--"}
              </span>
            </p>
          </div>
          {isDataMode && (
            <>
              <div className="pt-3 lg:pt-0 sm:px-5">
                <p className="text-xs text-[var(--vc-ink-muted)]">O₃ Ground Ozone</p>
                <p className="mt-1 text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
                  {airQuality?.current.o3 ?? "--"}
                  <span className="ml-1 text-xs font-normal text-[var(--vc-ink-muted)]">µg/m³</span>
                </p>
              </div>
              <div className="pt-3 lg:pt-0 sm:pl-5">
                <p className="text-xs text-[var(--vc-ink-muted)]">Wind / Pressure</p>
                <p className="mt-1 text-lg font-semibold font-mono-tabular text-[var(--vc-ink)]">
                  {airQuality?.weather.windKmh ?? "--"} km/h
                  <span className="block text-xs font-normal text-[var(--vc-ink-muted)]">
                    {airQuality?.weather.pressureHpa ?? "--"} hPa
                  </span>
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 24-Hour Air Quality Forecast Trend */}
      <section className="vc-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[var(--vc-ink-muted)]">
              {t.utility.forecastLabel} · {airQuality?.source || "Open-Meteo"}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)] mt-1">
              {t.overview.trendTitle}
            </h2>
          </div>
          <p className="text-sm text-[var(--vc-ink-muted)] max-w-md">{t.overview.trendSubtitle}</p>
        </div>

        <AirTrendChart
          hourly={airQuality?.forecast.hourly || []}
          bestWindowHour={lowerExposureHour?.time ?? ""}
          language={language}
        />
      </section>

      {/* Two-Column Balanced Section: Today's Rhythm & Interactive Family Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 cols: Today's Morning / Afternoon / Evening Family Routine */}
        <section className="lg:col-span-7 vc-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--vc-ink-muted)]">
                {t.utility.aiGuidanceLabel} · {profile.adults}A / {profile.children}C / {profile.seniors}S
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)] mt-1">
                {t.overview.todayRoutineTitle}
              </h2>
            </div>
            <button
              onClick={() => onNavigate("routines")}
              className="text-sm font-medium text-[var(--vc-accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{t.overview.openRoutines}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[var(--vc-border)]">
            {[
              { key: "morning", label: t.overview.morning, time: "06:30 – 10:30", text: routine.morning },
              { key: "afternoon", label: t.overview.afternoon, time: "11:30 – 16:30", text: routine.afternoon },
              { key: "evening", label: t.overview.evening, time: "17:30 – 22:00", text: routine.evening },
            ].map((slot) => (
              <div key={slot.key} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <div className="sm:col-span-3">
                  <p className="text-sm font-semibold text-[var(--vc-ink)]">{slot.label}</p>
                  <p className="text-xs font-mono-tabular text-[var(--vc-ink-muted)]">{slot.time}</p>
                </div>
                <p className="sm:col-span-9 text-sm leading-relaxed text-[var(--vc-ink-muted)]">
                  {slot.text}
                </p>
              </div>
            ))}
          </div>

          {/* Direct Navigation Shortcuts */}
          <div className="pt-4 border-t border-[var(--vc-border)] flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate("indoor")}
              className="px-4 py-2.5 rounded-xl border border-[var(--vc-border)] text-sm font-medium text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] transition-colors whitespace-nowrap min-h-[44px]"
            >
              {t.overview.openIndoor}
            </button>
            <button
              onClick={() => onNavigate("scan")}
              className="px-4 py-2.5 rounded-xl border border-[var(--vc-border)] text-sm font-medium text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] transition-colors whitespace-nowrap min-h-[44px]"
            >
              {t.overview.openScan}
            </button>
          </div>
        </section>

        {/* Right 5 cols: Interactive Exposure-Reduction Checklist */}
        <section className="lg:col-span-5 vc-surface p-6 sm:p-8 space-y-5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)]">
              {t.overview.checklistTitle}
            </h2>
            <span className="text-xs font-mono-tabular text-[var(--vc-ink-muted)] whitespace-nowrap">
              {completedCount}/{checklist.length} {t.overview.completedCount}
            </span>
          </div>

          <ul className="divide-y divide-[var(--vc-border)]">
            {checklist.map((item) => (
              <li key={item.id} className="py-3 flex items-start gap-3 group">
                <button
                  type="button"
                  onClick={() => onToggleTask(item.id)}
                  aria-label={`Complete task: ${item.title}`}
                  aria-pressed={item.completed}
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    item.completed
                      ? "bg-[var(--vc-accent)] border-[var(--vc-accent)] text-white"
                      : "border-[var(--vc-border)] hover:border-[var(--vc-accent)] bg-white"
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-snug ${
                      item.completed ? "line-through text-[var(--vc-ink-muted)]" : "text-[var(--vc-ink)]"
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--vc-ink-muted)] mt-0.5">
                    {item.category}
                    {item.addedBy === "voice" ? " · Voice" : item.addedBy === "ai" ? " · AI Plan" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTask(item.id)}
                  aria-label={`Remove task: ${item.title}`}
                  className="p-1.5 text-[var(--vc-ink-muted)] hover:text-red-700 opacity-60 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddSubmit} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              aria-label={t.overview.addTaskPlaceholder}
              placeholder={t.overview.addTaskPlaceholder}
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-[var(--vc-ink)] placeholder:text-[var(--vc-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--vc-accent)]/30"
            />
            <button
              type="submit"
              className="vc-btn-primary px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t.overview.addTaskBtn}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Honest Data Provenance & Public Health Footer Note */}
      <p className="text-xs leading-relaxed text-[var(--vc-ink-muted)] px-1">
        {t.overview.publicHealthNote}
        {airQuality && (
          <span className="font-mono-tabular">
            {" "}
            ({airQuality.source} · {airQuality.location.lat.toFixed(2)}°N, {airQuality.location.lon.toFixed(2)}°E)
          </span>
        )}
      </p>
        </>
      )}
    </div>
  );
}
