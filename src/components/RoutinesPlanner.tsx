import { useState } from "react";
import { Check, Loader2, Plus, Sparkles } from "lucide-react";
import type { AirQualityData, ChecklistItem, FamilyProfile, GeneratedPlan, LanguageCode, PlanType } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { formatForecastDateTime, getLowerExposureHour } from "../lib/aqi";
import COMMUTE_IMAGE from "../assets/images/family_morning_walk_1795286216811.webp";

interface RoutinesPlannerProps {
  airQuality: AirQualityData | null;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  onAddTask: (title: string, category?: ChecklistItem["category"], addedBy?: ChecklistItem["addedBy"]) => void;
}

const PLAN_ORDER: PlanType[] = [
  "daily_routine",
  "weekly_wellness",
  "commute_plan",
  "indoor_checklist",
  "budget_upgrade",
  "winter_preparedness",
];

export function RoutinesPlanner({ airQuality, profile, language, t, onAddTask }: RoutinesPlannerProps) {
  const [selectedPlanType, setSelectedPlanType] = useState<PlanType>("daily_routine");
  const [generatedPlans, setGeneratedPlans] = useState<Partial<Record<PlanType, GeneratedPlan>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedTasksSet, setAddedTasksSet] = useState<Record<string, boolean>>({});
  const [imgFailed, setImgFailed] = useState(false);

  const activePlan = generatedPlans[selectedPlanType];
  const currentAqi = airQuality?.current.aqi;
  const lowerExposureHour = getLowerExposureHour(airQuality);

  const handleGeneratePlan = async (planType: PlanType = selectedPlanType) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planType,
          airQuality,
          profile,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not generate plan right now.");
      }
      setGeneratedPlans((prev) => ({ ...prev, [planType]: data as GeneratedPlan }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate plan right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSingleTask = (task: string) => {
    onAddTask(task, selectedPlanType === "commute_plan" ? "commute" : "indoor", "ai");
    setAddedTasksSet((prev) => ({ ...prev, [task]: true }));
  };

  const handleAddAllTasks = (tasks: string[]) => {
    tasks.forEach((task) => {
      if (!addedTasksSet[task]) {
        onAddTask(task, selectedPlanType === "commute_plan" ? "commute" : "indoor", "ai");
      }
    });
    const next: Record<string, boolean> = { ...addedTasksSet };
    tasks.forEach((task) => {
      next[task] = true;
    });
    setAddedTasksSet(next);
  };

  return (
    <div className="space-y-8">
      {/* Header & Commute Editorial Highlight */}
      <section className="vc-surface overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[var(--vc-ink-muted)]">
                {t.utility.aiGuidanceLabel} · {airQuality?.location.name || "Your City"} · AQI{" "}
                <span className="font-mono-tabular font-medium text-[var(--vc-ink)]">{currentAqi ?? "--"}</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--vc-ink)] text-balance">
                {t.routines.title}
              </h1>
              <p className="text-[15px] leading-relaxed text-[var(--vc-ink-muted)] max-w-xl">
                {t.routines.subtitle}
              </p>
            </div>

            {/* Interactive Plan Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PLAN_ORDER.map((planId) => {
                const item = t.routines.planTypes[planId];
                const isActive = selectedPlanType === planId;
                return (
                  <button
                    key={planId}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedPlanType(planId)}
                    className={`text-left p-3.5 rounded-xl border transition-all min-h-[64px] ${
                      isActive
                        ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)] text-[var(--vc-ink)]"
                        : "border-[var(--vc-border)] bg-white hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink)]"
                    }`}
                  >
                    <p className="text-sm font-semibold leading-tight">{item.label}</p>
                    <p className="text-xs text-[var(--vc-ink-muted)] mt-1 line-clamp-2">{item.shortDesc}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => handleGeneratePlan(selectedPlanType)}
                disabled={loading}
                className="vc-btn-primary px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap min-h-[44px] disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{loading ? t.routines.generating : t.routines.generateBtn}</span>
              </button>
              <span className="text-xs text-[var(--vc-ink-muted)]">
                {lowerExposureHour ? (
                  <>{t.overview.safestWindow}: <strong className="font-mono-tabular text-[var(--vc-ink)]">{formatForecastDateTime(lowerExposureHour.time, language)}</strong></>
                ) : t.overview.noLowerExposureHour}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-slate-900">
            {!imgFailed ? (
              <img
                src={COMMUTE_IMAGE}
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                alt="Parent and child walking along a quiet tree-lined neighborhood street in winter morning light wearing fitted masks"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-emerald-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white space-y-1.5">
              <p className="text-xs text-white/80">
                {t.routines.lowEmissionTitle}
              </p>
              <p className="text-sm leading-relaxed text-white/95">
                {language === "hi"
                  ? "व्यस्त मुख्य सड़क से एक गली अंदर चलने पर भी ट्रैफिक धुएं का सीधा असर काफी कम हो सकता है।"
                  : language === "pa"
                    ? "ਭੀੜ ਵਾਲੀ ਮੁੱਖ ਸੜਕ ਦੀ ਥਾਂ ਸ਼ਾਂਤ ਗਲੀ ਚੁਣਨ ਨਾਲ ਟ੍ਰੈਫਿਕ ਦੇ ਧੂੰਏਂ ਦਾ ਅਸਰ ਕਾਫ਼ੀ ਘੱਟਦਾ ਹੈ।"
                    : "Stepping even one quiet side-street away from heavy traffic corridors noticeably lowers tailpipe exposure during school drop-offs."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* AI Generated Plan Output */}
      {activePlan ? (
        <section className="vc-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--vc-border)]">
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--vc-ink-muted)]">
                {t.utility.aiGuidanceLabel} · {t.routines.planTypes[activePlan.planType].label}
              </p>
              <h2 className="font-display text-2xl font-medium text-[var(--vc-ink)]">{activePlan.title}</h2>
              <p className="text-sm leading-relaxed text-[var(--vc-ink-muted)] max-w-3xl">{activePlan.overview}</p>
            </div>
            {activePlan.checklistTasks?.length > 0 && (
              <button
                type="button"
                onClick={() => handleAddAllTasks(activePlan.checklistTasks)}
                className="vc-btn-primary px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>{t.routines.addAllTasks}</span>
              </button>
            )}
          </div>

          {activePlan.safestWindowNote && (
            <div className="vc-surface-subtle px-5 py-3.5 text-sm text-[var(--vc-ink)]">
              {activePlan.safestWindowNote}
            </div>
          )}

          {/* Plan Timeline / Sections */}
          <div className="divide-y divide-[var(--vc-border)]">
            {activePlan.sections?.map((sec, idx) => (
              <div key={idx} className="py-5 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-3 space-y-1">
                  <p className="text-xs font-mono-tabular font-medium text-[var(--vc-accent)]">
                    {sec.timeOrPhase}
                  </p>
                  <h3 className="text-base font-semibold text-[var(--vc-ink)]">{sec.heading}</h3>
                </div>
                <div className="lg:col-span-9 space-y-3">
                  <p className="text-sm leading-relaxed text-[var(--vc-ink-muted)]">{sec.guidance}</p>
                  {sec.actions?.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-[var(--vc-ink)]">
                      {sec.actions.map((act, aIdx) => (
                        <li key={aIdx} className="flex items-start gap-2.5">
                          <span className="text-[var(--vc-accent)] font-semibold" aria-hidden="true">
                            —
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.lowEmissionTip && (
                    <p className="text-xs text-[var(--vc-ink-muted)] pt-1">
                      <strong className="text-[var(--vc-ink)]">Low-emission habit:</strong> {sec.lowEmissionTip}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Individual Checkable Plan Tasks */}
          {activePlan.checklistTasks?.length > 0 && (
            <div className="pt-5 border-t border-[var(--vc-border)] space-y-3">
              <p className="text-sm font-semibold text-[var(--vc-ink)]">Quick-add actions to today&apos;s checklist</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {activePlan.checklistTasks.map((task) => {
                  const isAdded = Boolean(addedTasksSet[task]);
                  return (
                    <button
                      key={task}
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddSingleTask(task)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm flex items-center justify-between gap-3 transition-colors min-h-[44px] ${
                        isAdded
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                          : "border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink)]"
                      }`}
                    >
                      <span className="leading-snug">{task}</span>
                      {isAdded ? (
                        <Check className="w-4 h-4 shrink-0 text-emerald-700" />
                      ) : (
                        <Plus className="w-4 h-4 shrink-0 text-[var(--vc-ink-muted)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activePlan.guidanceDisclaimer && (
            <p className="text-xs text-[var(--vc-ink-muted)] pt-2">{activePlan.guidanceDisclaimer}</p>
          )}
        </section>
      ) : (
        /* Always-Available Practical Low-Emission Commute & Exercise Guidance before AI generation */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="vc-surface p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-medium text-[var(--vc-ink)]">
              {t.routines.lowEmissionTitle}
            </h2>
            <ul className="divide-y divide-[var(--vc-border)] text-sm">
              <li className="py-3 first:pt-0">
                <p className="font-medium text-[var(--vc-ink)]">Bundle essential errands into one trip</p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Combining grocery, pharmacy, and school pickups can reduce the number of cold engine starts. Check air quality and local advisories before leaving.
                </p>
              </li>
              <li className="py-3">
                <p className="font-medium text-[var(--vc-ink)]">Set car AC to cabin recirculation in traffic</p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Switching to recirculate mode in slow urban traffic or school drop-off queues cuts in-cabin PM2.5 sharply; briefly crack fresh air only on open stretches to keep CO₂ comfortable.
                </p>
              </li>
              <li className="py-3 last:pb-0">
                <p className="font-medium text-[var(--vc-ink)]">Carpool, metro, or shaded side-lanes</p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Share school runs with a neighboring family on high-smog weeks, or walk along quieter residential lanes when AQI dips below 120.
                </p>
              </li>
            </ul>
          </section>

          <section className="vc-surface p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-medium text-[var(--vc-ink)]">
              {t.routines.exerciseSwapTitle}
            </h2>
            <ul className="divide-y divide-[var(--vc-border)] text-sm">
              <li className="py-3 first:pt-0">
                <p className="font-medium text-[var(--vc-ink)]">
                  When outdoor U.S. AQI exceeds 150{currentAqi !== undefined && (<> (currently <span className="font-mono-tabular">{currentAqi}</span>)</>)}
                </p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Deep aerobic breathing pulls 5–10× more fine PM2.5 deeper into lungs. Swap morning runs for a 20-minute indoor mobility flow, yoga, stair climbing, or resistance bands.
                </p>
              </li>
              <li className="py-3">
                <p className="font-medium text-[var(--vc-ink)]">Active indoor play for kids</p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Keep children joyful and active without screen guilt: living-room obstacle courses, dance sessions, or indoor skipping in your cleanest filtered room.
                </p>
              </li>
              <li className="py-3 last:pb-0">
                <p className="font-medium text-[var(--vc-ink)]">Gentle breathing for older adults</p>
                <p className="text-[var(--vc-ink-muted)] mt-0.5">
                  Shift early-morning park walks indoors until afternoon warmth lifts ground-level winter haze.
                </p>
              </li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
