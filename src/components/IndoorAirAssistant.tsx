import { useState } from "react";
import { Check, Plus, ShieldCheck, SlidersHorizontal, Wind } from "lucide-react";
import type { AirQualityData, ChecklistItem, FamilyProfile, LanguageCode } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { calculateRecommendedCadr, formatForecastDateTime, getWindowRecommendation } from "../lib/aqi";
import BEDROOM_IMAGE from "../assets/images/indoor_bedroom_purifier_1795286216423.webp";
import KITCHEN_IMAGE from "../assets/images/clean_kitchen_ventilation_1795286215673.webp";

interface IndoorAirAssistantProps {
  airQuality: AirQualityData | null;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  onAddTask: (title: string, category?: ChecklistItem["category"], addedBy?: ChecklistItem["addedBy"]) => void;
}

export function IndoorAirAssistant({ airQuality, profile, language, t, onAddTask }: IndoorAirAssistantProps) {
  const [roomSqFt, setRoomSqFt] = useState<number>(profile.roomSizeSqFt || 180);
  const [budgetView, setBudgetView] = useState<"zero_low" | "moderate" | "flexible">(profile.budget);
  const [filterReminderAdded, setFilterReminderAdded] = useState(false);
  const [bedroomImgErr, setBedroomImgErr] = useState(false);
  const [kitchenImgErr, setKitchenImgErr] = useState(false);

  const windowAdvice = getWindowRecommendation(airQuality);
  const cadr = calculateRecommendedCadr(roomSqFt, (airQuality?.current.aqi ?? 150) > 150);

  const handleAddFilterTask = () => {
    const label =
      language === "hi"
        ? "एयर प्यूरीफायर प्री-फिल्टर साफ करें और HEPA फिल्टर की स्थिति जांचें"
        : language === "pa"
          ? "ਏਅਰ ਪਿਊਰੀਫਾਇਰ ਦਾ ਪ੍ਰੀ-ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ ਅਤੇ HEPA ਫਿਲਟਰ ਜਾਂਚੋ"
          : "Vacuum air purifier pre-filter mesh and inspect HEPA filter color";
    onAddTask(label, "maintenance", "user");
    setFilterReminderAdded(true);
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Live Smart Window Advisor */}
      <section className="vc-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs text-[var(--vc-ink-muted)]">
            {t.utility.liveDataLabel} · Outdoor AQI{" "}
            <span className="font-mono-tabular font-medium text-[var(--vc-ink)]">
              {airQuality?.current.aqi ?? "--"}
            </span>{" "}
            · {airQuality?.location.name || "Your City"}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--vc-ink)] text-balance">
            {t.indoor.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--vc-ink-muted)] max-w-2xl">
            {t.indoor.subtitle}
          </p>
        </div>

        {/* Smart Window Advisor */}
        <div className="vc-surface-subtle p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-8 space-y-1.5">
            <p className="text-xs font-medium text-[var(--vc-ink-muted)]">{t.indoor.windowAdvisorTitle}</p>
            <h2
              className={`text-xl font-semibold ${
                windowAdvice.status === "open"
                  ? "text-emerald-700"
                  : windowAdvice.status === "brief"
                    ? "text-amber-700"
                    : "text-rose-800"
              }`}
            >
              {windowAdvice.status === "open"
                ? t.indoor.openWindows
                : windowAdvice.status === "brief"
                  ? t.indoor.briefVentilation
                  : windowAdvice.status === "closed"
                    ? t.indoor.keepClosed
                    : t.indoor.ventilationUnknown}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--vc-ink-muted)]">
              {t.indoor.ventilationGuidance}
            </p>
          </div>
          <div className="md:col-span-4 md:border-l md:border-[var(--vc-border)] md:pl-5 space-y-1">
            {windowAdvice.ventilationHour ? (
              <>
                <p className="text-xs text-[var(--vc-ink-muted)]">{t.overview.safestWindow}</p>
                <p className="text-lg font-semibold font-mono-tabular text-[var(--vc-ink)]">
                  {formatForecastDateTime(windowAdvice.ventilationHour.time, language)}
                </p>
                <p className="text-xs text-[var(--vc-ink-muted)]">
                  {t.utility.forecastLabel} · AQI {windowAdvice.ventilationHour.aqi}
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--vc-ink-muted)]">{t.overview.noLowerExposureHour}</p>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Room Size & Budget Purifier Sizing + Placement Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <section className="lg:col-span-7 vc-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)]">
              {t.indoor.calculatorTitle}
            </h2>
            <SlidersHorizontal className="w-5 h-5 text-[var(--vc-ink-muted)] shrink-0" />
          </div>

          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <label htmlFor="room-size-slider" className="text-sm font-medium text-[var(--vc-ink)]">
                {t.indoor.roomSizeLabel}
              </label>
              <span className="font-mono-tabular text-lg font-semibold text-[var(--vc-accent)]">
                {roomSqFt} sq ft <span className="text-xs font-normal text-[var(--vc-ink-muted)]">({Math.round(roomSqFt * 0.0929)} m²)</span>
              </span>
            </div>
            <input
              id="room-size-slider"
              type="range"
              min={80}
              max={600}
              step={10}
              value={roomSqFt}
              onChange={(e) => setRoomSqFt(Number(e.target.value))}
              className="w-full accent-[var(--vc-accent)] cursor-pointer"
            />
            <div className="flex justify-between text-xs font-mono-tabular text-[var(--vc-ink-muted)]">
              <span>80 sq ft (Small bedroom)</span>
              <span>250 sq ft (Master)</span>
              <span>600 sq ft (Living room)</span>
            </div>
          </div>

          {/* Budget Segmented Control */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[var(--vc-surface-subtle)] rounded-xl">
            {(
              [
                { id: "zero_low", label: "Zero / Low Cost" },
                { id: "moderate", label: "Moderate Budget" },
                { id: "flexible", label: "Flexible / Multi-Room" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={budgetView === opt.id}
                onClick={() => setBudgetView(opt.id)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap min-h-[38px] ${
                  budgetView === opt.id
                    ? "bg-white text-[var(--vc-ink)] shadow-sm"
                    : "text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Calculated CADR Output */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--vc-border)]">
            <div>
              <p className="text-xs text-[var(--vc-ink-muted)]">{t.indoor.recommendedCadr}</p>
              <p className="mt-1 text-2xl font-semibold font-mono-tabular text-[var(--vc-ink)]">
                {cadr.cadrM3h} <span className="text-sm font-normal text-[var(--vc-ink-muted)]">m³/h</span>
              </p>
              <p className="text-xs font-mono-tabular text-[var(--vc-ink-muted)]">
                ≈ {cadr.cadrCfm} CFM · {cadr.ach} air changes/hr
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--vc-ink-muted)]">Filter specification to look for</p>
              <p className="mt-1 text-sm font-semibold text-[var(--vc-ink)]">
                True HEPA H13 + Washable Pre-filter
              </p>
              <p className="text-xs text-[var(--vc-ink-muted)] mt-0.5">
                Avoid ionizers or ozone generators — mechanical HEPA filtration is safest for children and asthma.
              </p>
            </div>
          </div>

          {/* Tailored Budget Guidance */}
          <div className="vc-surface-subtle p-4 text-sm text-[var(--vc-ink-muted)] leading-relaxed">
            {budgetView === "zero_low" ? (
              <p>
                <strong className="text-[var(--vc-ink)]">Zero &amp; Low-Cost Focus:</strong> Focus on creating one cleaner sleeping room first. Seal window/door gaps with inexpensive EPDM foam weatherstripping, wet-mop daily instead of dry sweeping, cover pots and run kitchen exhaust during cooking, and keep interior bedroom doors closed on severe smog nights.
              </p>
            ) : budgetView === "moderate" ? (
              <p>
                <strong className="text-[var(--vc-ink)]">Smart Moderate Budget:</strong> Buy one simple, reliable mechanical HEPA H13 purifier rated for at least{" "}
                <span className="font-mono-tabular text-[var(--vc-ink)]">{cadr.cadrM3h} m³/h</span> CADR (skip Wi-Fi gimmicks; prioritize affordable replacement filters) and move it from the living area by day to the main sleeping room 45 minutes before bedtime.
              </p>
            ) : (
              <p>
                <strong className="text-[var(--vc-ink)]">Whole-Family Comfort:</strong> Dedicate quiet-mode oversized HEPA purifiers (running on medium speed for low noise) to children&apos;s and elders&apos; bedrooms plus one higher-CADR unit for the main family lounge, paired with a standalone laser PM2.5 monitor to verify indoor levels.
              </p>
            )}
          </div>
        </section>

        {/* Right 5 cols: Bedroom Purifier Placement Editorial Visual */}
        <section className="lg:col-span-5 vc-surface overflow-hidden flex flex-col">
          <div className="relative h-56 sm:h-64 bg-slate-900">
            {!bedroomImgErr ? (
              <img
                src={BEDROOM_IMAGE}
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                alt="Minimalist HEPA air purifier placed thoughtfully in a calm modern bedroom with clear airflow space"
                referrerPolicy="no-referrer"
                onError={() => setBedroomImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-emerald-950 flex items-center justify-center">
                <Wind className="w-10 h-10 text-white/30" />
              </div>
            )}
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h3 className="font-display text-lg font-medium text-[var(--vc-ink)]">
                {t.indoor.purifierPlacementTitle}
              </h3>
              <ul className="space-y-2 text-sm text-[var(--vc-ink-muted)]">
                <li>— Leave 30–50 cm clearance on all sides; avoid tight corners or heavy curtains.</li>
                <li>— Keep bedroom doors and windows closed while running so clean air does not escape.</li>
                <li>— Vacuum the outer pre-filter mesh every 2 weeks during winter smog to double HEPA filter life.</li>
              </ul>
            </div>
            <button
              type="button"
              disabled={filterReminderAdded}
              onClick={handleAddFilterTask}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 min-h-[44px] transition-colors ${
                filterReminderAdded
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink)]"
              }`}
            >
              {filterReminderAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{filterReminderAdded ? t.routines.addedToChecklist : t.indoor.addFilterReminder}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Cooking & Indoor Pollution Source Control */}
      <section className="vc-surface overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[240px] bg-slate-900">
            {!kitchenImgErr ? (
              <img
                src={KITCHEN_IMAGE}
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                alt="Clean modern family kitchen with range hood exhaust vent turned on over a covered simmering pot"
                referrerPolicy="no-referrer"
                onError={() => setKitchenImgErr(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-teal-950" />
            )}
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--vc-ink)]">
              {t.indoor.sourceControlTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <p className="font-semibold text-[var(--vc-ink)]">Cooking &amp; Tadka Smoke</p>
                <p className="text-[var(--vc-ink-muted)] mt-1 leading-relaxed">
                  High-heat frying and tempering can spike indoor PM2.5 above outdoor smog. Turn on the chimney or exhaust fan 5 minutes early, use back burners, and keep lids on simmering pots.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--vc-ink)]">Incense, Candles &amp; Mosquito Coils</p>
                <p className="text-[var(--vc-ink-muted)] mt-1 leading-relaxed">
                  Skip agarbatti, scented candles, dhoop, and burning mosquito coils inside closed winter rooms—they release concentrated ultrafine particles and VOCs directly into breathing zones.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--vc-ink)]">Wet Mopping Over Dry Sweeping</p>
                <p className="text-[var(--vc-ink-muted)] mt-1 leading-relaxed">
                  Dry brooms and feather dusters kick settled PM10 back into the air for hours. Damp microfiber cloths and wet mopping trap dust cleanly at zero extra cost.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--vc-ink)]">Fragrance-Free Cleaning</p>
                <p className="text-[var(--vc-ink-muted)] mt-1 leading-relaxed">
                  Choose mild, unscented soaps or vinegar-water solutions over aerosol sprays and harsh bleach fumes when windows must remain shut.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evidence Transparency: Proven Measures vs Optional Lifestyle */}
      <section className="vc-surface p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[var(--vc-accent)] shrink-0" />
          <h2 className="font-display text-xl font-medium text-[var(--vc-ink)]">{t.indoor.evidenceTitle}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-emerald-800">{t.indoor.provenHeading}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--vc-ink-muted)] leading-relaxed">
              <li>
                <strong className="text-[var(--vc-ink)]">True HEPA H13 / MERV-13 Filtration:</strong> Mechanically captures 99.9%+ of fine PM2.5 particles when sized properly for the room.
              </li>
              <li>
                <strong className="text-[var(--vc-ink)]">Source Control &amp; Ducted Exhaust:</strong> Stopping smoke from gas cooking, incense, and dry sweeping prevents massive indoor spikes.
              </li>
              <li>
                <strong className="text-[var(--vc-ink)]">Fitted N95 / KF94 Respirators:</strong> Proven to sharply cut fine-particle inhalation during severe outdoor commutes when sealed snugly over the nose bridge.
              </li>
              <li>
                <strong className="text-[var(--vc-ink)]">Weatherstripping &amp; Door Draft Stoppers:</strong> Reduces smoky outdoor air leaking into bedrooms overnight.
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:border-l md:border-[var(--vc-border)] md:pl-8">
            <h3 className="text-sm font-semibold text-amber-800">{t.indoor.optionalHeading}</h3>
            <ul className="space-y-2.5 text-sm text-[var(--vc-ink-muted)] leading-relaxed">
              <li>
                <strong className="text-[var(--vc-ink)]">Indoor Houseplants (Snake Plant, Areca Palm):</strong> Wonderful for calm mood, aesthetics, and family joy—but peer-reviewed chamber studies show houseplants remove negligible PM2.5 during urban winter smog. Enjoy them for serenity, not as smog purifiers.
              </li>
              <li>
                <strong className="text-[var(--vc-ink)]">DIY Box-Fan + MERV-13 Filter (Corsi-Rosenthal):</strong> Can meaningfully reduce particles on a tight budget, but requires a certified modern fan with thermal cutoff protection and tight tape sealing—never leave unattended if overheating.
              </li>
              <li>
                <strong className="text-[var(--vc-ink)]">Salt Lamps, Essential Oils &amp; Ozone Ionizers:</strong> Not proven to clear PM2.5; diffusing oils or generating ozone in closed winter rooms can actually irritate sensitive lungs.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
