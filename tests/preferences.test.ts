import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import type { ChecklistItem, CityLocation, FamilyProfile } from "../src/types";
import {
  loadChecklist,
  loadCity,
  loadLanguage,
  loadProfile,
  savePreference,
  STORAGE_KEYS,
} from "../src/lib/preferences";

const fallbackProfile: FamilyProfile = {
  persona: "parent",
  experienceStyle: "calm",
  adults: 2,
  children: 1,
  seniors: 0,
  sensitivities: "",
  budget: "moderate",
  roomSizeSqFt: 180,
  hasPurifier: true,
  cookingFuel: "gas_chimney",
  windowSealing: "average",
  schoolDropoffTime: "07:45",
  workCommuteMode: "car",
  exerciseHabit: "morning_outdoor",
};

const fallbackCity: CityLocation = {
  id: "delhi", name: "Delhi", region: "Delhi", country: "India", lat: 28.6, lon: 77.2,
};

const task: ChecklistItem = { id: "check-aqi", title: "Check the AQI", category: "outdoor", completed: false };
const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

afterEach(() => {
  if (originalLocalStorage) {
    Object.defineProperty(globalThis, "localStorage", originalLocalStorage);
  } else {
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});

function useStoredValues(values: Record<string, string> = {}) {
  const entries = new Map(Object.entries(values));
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
    },
  });
  return entries;
}

test("reads and writes the existing storage keys and formats", () => {
  const values = useStoredValues({ [STORAGE_KEYS.language]: "hi" });
  assert.equal(loadLanguage(), "hi");

  savePreference(STORAGE_KEYS.language, "pa");
  savePreference(STORAGE_KEYS.city, fallbackCity);
  assert.equal(values.get(STORAGE_KEYS.language), "pa");
  assert.deepEqual(loadCity({ ...fallbackCity, name: "Other city" }), fallbackCity);
});

test("recovers valid profile fields from partial and malformed saved profiles", () => {
  useStoredValues({
    [STORAGE_KEYS.profile]: JSON.stringify({ persona: "organizer", children: 0, adults: -1, budget: "invalid" }),
    [STORAGE_KEYS.city]: JSON.stringify({ ...fallbackCity, lat: 91 }),
  });

  assert.deepEqual(loadProfile(fallbackProfile), { ...fallbackProfile, persona: "organizer", children: 0 });
  assert.deepEqual(loadCity(fallbackCity), fallbackCity);
});

test("keeps valid checklist items and respects a deliberately empty checklist", () => {
  useStoredValues({ [STORAGE_KEYS.checklist]: JSON.stringify([null, task, { ...task, completed: "false" }]) });
  assert.deepEqual(loadChecklist([]), [task]);

  savePreference(STORAGE_KEYS.checklist, []);
  assert.deepEqual(loadChecklist([task]), []);
});

test("continues with defaults when browser storage is unavailable", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Storage blocked");
    },
  });

  assert.equal(loadLanguage(), "en");
  assert.deepEqual(loadProfile(fallbackProfile), fallbackProfile);
  assert.deepEqual(loadChecklist([task]), [task]);
  assert.doesNotThrow(() => savePreference(STORAGE_KEYS.language, "hi"));
});
