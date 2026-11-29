import type { ChecklistItem, CityLocation, FamilyProfile, LanguageCode } from "../types";

export const STORAGE_KEYS = {
  profile: "vayucare_profile_v1",
  language: "vayucare_lang_v1",
  city: "vayucare_city_v1",
  checklist: "vayucare_checklist_v1",
} as const;

interface StoredPreferences {
  [STORAGE_KEYS.profile]: FamilyProfile;
  [STORAGE_KEYS.language]: LanguageCode;
  [STORAGE_KEYS.city]: CityLocation;
  [STORAGE_KEYS.checklist]: ChecklistItem[];
}

function readPreference(key: keyof StoredPreferences): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readJsonPreference(key: keyof StoredPreferences): unknown {
  const value = readPreference(key);
  if (value === null) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function savePreference<Key extends keyof StoredPreferences>(
  key: Key,
  value: StoredPreferences[Key],
): void {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    // Preferences remain usable for this visit when storage is unavailable.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return options.some((option) => option === value);
}

function isNumberInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function loadLanguage(): LanguageCode {
  const language = readPreference(STORAGE_KEYS.language);
  return language === "hi" || language === "pa" ? language : "en";
}

export function loadProfile(fallback: FamilyProfile): FamilyProfile {
  const profile = readJsonPreference(STORAGE_KEYS.profile);
  if (!isRecord(profile)) return fallback;

  return {
    persona: isOneOf(profile.persona, ["parent", "professional", "organizer", "budget", "first_timer"])
      ? profile.persona : fallback.persona,
    experienceStyle: isOneOf(profile.experienceStyle, ["calm", "data", "minimal", "playful", "wellness"])
      ? profile.experienceStyle : fallback.experienceStyle,
    adults: isCount(profile.adults) ? profile.adults : fallback.adults,
    children: isCount(profile.children) ? profile.children : fallback.children,
    seniors: isCount(profile.seniors) ? profile.seniors : fallback.seniors,
    sensitivities: typeof profile.sensitivities === "string" ? profile.sensitivities : fallback.sensitivities,
    budget: isOneOf(profile.budget, ["zero_low", "moderate", "flexible"]) ? profile.budget : fallback.budget,
    roomSizeSqFt: isNumberInRange(profile.roomSizeSqFt, 0, Number.MAX_SAFE_INTEGER)
      ? profile.roomSizeSqFt : fallback.roomSizeSqFt,
    hasPurifier: typeof profile.hasPurifier === "boolean" ? profile.hasPurifier : fallback.hasPurifier,
    cookingFuel: isOneOf(profile.cookingFuel, ["gas_chimney", "gas_no_chimney", "induction"])
      ? profile.cookingFuel : fallback.cookingFuel,
    windowSealing: isOneOf(profile.windowSealing, ["well_sealed", "average", "drafty"])
      ? profile.windowSealing : fallback.windowSealing,
    schoolDropoffTime: typeof profile.schoolDropoffTime === "string" ? profile.schoolDropoffTime : fallback.schoolDropoffTime,
    workCommuteMode: isOneOf(profile.workCommuteMode, ["car", "public_transit", "walk_cycle", "wfh"])
      ? profile.workCommuteMode : fallback.workCommuteMode,
    exerciseHabit: isOneOf(profile.exerciseHabit, ["morning_outdoor", "evening_outdoor", "indoor"])
      ? profile.exerciseHabit : fallback.exerciseHabit,
  };
}

export function isCityLocation(value: unknown): value is CityLocation {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.region === "string"
    && typeof value.country === "string"
    && isNumberInRange(value.lat, -90, 90)
    && isNumberInRange(value.lon, -180, 180);
}

export function loadCity(fallback: CityLocation): CityLocation {
  const city = readJsonPreference(STORAGE_KEYS.city);
  return isCityLocation(city) ? city : fallback;
}

function isChecklistItem(value: unknown): value is ChecklistItem {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.title === "string"
    && isOneOf(value.category, ["indoor", "outdoor", "maintenance", "commute"])
    && typeof value.completed === "boolean"
    && (value.addedBy === undefined || isOneOf(value.addedBy, ["default", "user", "ai", "voice"]));
}

export function loadChecklist(fallback: ChecklistItem[]): ChecklistItem[] {
  const items = readJsonPreference(STORAGE_KEYS.checklist);
  if (!Array.isArray(items)) return fallback;

  const validItems = items.filter(isChecklistItem);
  return items.length > 0 && validItems.length === 0 ? fallback : validItems;
}
