import { X } from "lucide-react";
import type { BudgetTier, ExperienceStyleId, FamilyProfile, LanguageCode, PersonaId } from "../types";
import type { TranslationPack } from "../i18n/translations";

interface PersonalizeDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: FamilyProfile;
  onUpdateProfile: (patch: Partial<FamilyProfile>) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  t: TranslationPack;
}

const PERSONAS: PersonaId[] = ["parent", "professional", "organizer", "budget", "first_timer"];
const STYLES: ExperienceStyleId[] = ["calm", "data", "minimal", "playful", "wellness"];

export function PersonalizeDrawer({
  open,
  onClose,
  profile,
  onUpdateProfile,
  language,
  onChangeLanguage,
  t,
}: PersonalizeDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.personalize.title}
        className="w-full max-w-xl bg-[var(--vc-surface)] h-full flex flex-col border-l border-[var(--vc-border)] shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[var(--vc-border)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-medium text-[var(--vc-ink)]">{t.personalize.title}</h2>
            <p className="text-xs text-[var(--vc-ink-muted)]">{t.personalize.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Language */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.languageLabel}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { code: "en", label: "English" },
                  { code: "hi", label: "हिन्दी" },
                  { code: "pa", label: "ਪੰਜਾਬੀ" },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onChangeLanguage(lang.code)}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors min-h-[44px] ${
                    language === lang.code
                      ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)] text-[var(--vc-ink)]"
                      : "border-[var(--vc-border)] text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Persona Selector */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.personaLabel}</p>
            <div className="space-y-2">
              {PERSONAS.map((pid) => {
                const info = t.personalize.personas[pid];
                const active = profile.persona === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onUpdateProfile({ persona: pid })}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                      active
                        ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)]"
                        : "border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[var(--vc-ink)]">{info.title}</p>
                    <p className="text-xs text-[var(--vc-ink-muted)] mt-0.5">{info.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Experience Style Selector */}
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.styleLabel}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STYLES.map((sid) => {
                const info = t.personalize.styles[sid];
                const active = profile.experienceStyle === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => onUpdateProfile({ experienceStyle: sid })}
                    className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                      active
                        ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)]"
                        : "border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[var(--vc-ink)]">{info.title}</p>
                    <p className="text-xs text-[var(--vc-ink-muted)] mt-0.5">{info.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Family Composition */}
          <div className="space-y-3 pt-2 border-t border-[var(--vc-border)]">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.familyLabel}</p>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { key: "adults", label: "Adults", min: 1 },
                  { key: "children", label: "Children", min: 0 },
                  { key: "seniors", label: "Older Adults", min: 0 },
                ] as const
              ).map((field) => (
                <div key={field.key} className="vc-surface-subtle p-3 space-y-2">
                  <p className="text-xs text-[var(--vc-ink-muted)]">{field.label}</p>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProfile({ [field.key]: Math.max(field.min, profile[field.key] - 1) })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-[var(--vc-border)] text-sm font-semibold"
                    >
                      -
                    </button>
                    <span className="font-mono-tabular font-semibold text-base text-[var(--vc-ink)]">
                      {profile[field.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateProfile({ [field.key]: Math.min(8, profile[field.key] + 1) })}
                      className="w-8 h-8 rounded-lg bg-white border border-[var(--vc-border)] text-sm font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sensitivities-input" className="text-xs font-medium text-[var(--vc-ink-muted)]">
                Sensitivities (e.g., mild asthma, allergies, infant, elder respiratory care)
              </label>
              <input
                id="sensitivities-input"
                type="text"
                value={profile.sensitivities}
                onChange={(e) => onUpdateProfile({ sensitivities: e.target.value })}
                placeholder="e.g., 6-year-old with seasonal cough, grandmother 72"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-[var(--vc-ink)]"
              />
            </div>
          </div>

          {/* Home Setup & Daily Schedule */}
          <div className="space-y-3 pt-2 border-t border-[var(--vc-border)]">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.homeLabel}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-[var(--vc-ink-muted)]">Main bedroom size (sq ft)</label>
                <input
                  type="number"
                  min={60}
                  max={1200}
                  value={profile.roomSizeSqFt}
                  onChange={(e) => onUpdateProfile({ roomSizeSqFt: Math.max(60, Number(e.target.value) || 150) })}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--vc-ink-muted)]">School / morning departure</label>
                <input
                  type="time"
                  value={profile.schoolDropoffTime}
                  onChange={(e) => onUpdateProfile({ schoolDropoffTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--vc-ink-muted)]">Cooking setup</label>
                <select
                  value={profile.cookingFuel}
                  onChange={(e) =>
                    onUpdateProfile({ cookingFuel: e.target.value as FamilyProfile["cookingFuel"] })
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)]"
                >
                  <option value="gas_chimney">Gas stove + exhaust chimney</option>
                  <option value="gas_no_chimney">Gas stove (no chimney)</option>
                  <option value="induction">Electric / induction cooktop</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--vc-ink-muted)]">Primary commute</label>
                <select
                  value={profile.workCommuteMode}
                  onChange={(e) =>
                    onUpdateProfile({ workCommuteMode: e.target.value as FamilyProfile["workCommuteMode"] })
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)]"
                >
                  <option value="car">Car / Carpool</option>
                  <option value="public_transit">Metro / Public Transit</option>
                  <option value="walk_cycle">Walking / Cycling</option>
                  <option value="wfh">Work from Home</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-[var(--vc-ink)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={profile.hasPurifier}
                onChange={(e) => onUpdateProfile({ hasPurifier: e.target.checked })}
                className="accent-[var(--vc-accent)] w-4 h-4"
              />
              <span>We currently own at least one HEPA air purifier</span>
            </label>
          </div>

          {/* Budget */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--vc-border)]">
            <p className="text-sm font-semibold text-[var(--vc-ink)]">{t.personalize.budgetLabel}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "zero_low", label: "Zero / Low" },
                  { id: "moderate", label: "Moderate" },
                  { id: "flexible", label: "Flexible" },
                ] as Array<{ id: BudgetTier; label: string }>
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onUpdateProfile({ budget: b.id })}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors min-h-[42px] ${
                    profile.budget === b.id
                      ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)] text-[var(--vc-ink)]"
                      : "border-[var(--vc-border)] text-[var(--vc-ink-muted)]"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-[var(--vc-border)]">
          <button
            type="button"
            onClick={onClose}
            className="vc-btn-primary w-full py-3 rounded-xl text-sm font-medium min-h-[46px]"
          >
            {t.personalize.saveClose}
          </button>
        </div>
      </div>
    </div>
  );
}
