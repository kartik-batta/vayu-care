import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Camera,
  CalendarClock,
  Home,
  LayoutDashboard,
  LocateFixed,
  MapPin,
  MessageCircleHeart,
  Mic,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type {
  AirQualityData,
  ChecklistItem,
  CityLocation,
  CoachMessage,
  FamilyProfile,
  LanguageCode,
  NavSection,
} from "./types";
import { PRESET_CITIES, TRANSLATIONS } from "./i18n/translations";
import { OverviewDashboard } from "./components/OverviewDashboard";
import { VoiceAssistantDrawer } from "./components/VoiceAssistantDrawer";
import { PersonalizeDrawer } from "./components/PersonalizeDrawer";

import {
  isCityLocation,
  loadChecklist,
  loadCity,
  loadLanguage,
  loadProfile,
  savePreference,
  STORAGE_KEYS,
} from "./lib/preferences";

const RoutinesPlanner = lazy(() =>
  import("./components/RoutinesPlanner").then(({ RoutinesPlanner }) => ({ default: RoutinesPlanner }))
);
const IndoorAirAssistant = lazy(() =>
  import("./components/IndoorAirAssistant").then(({ IndoorAirAssistant }) => ({ default: IndoorAirAssistant }))
);
const RoomVisionAnalyzer = lazy(() =>
  import("./components/RoomVisionAnalyzer").then(({ RoomVisionAnalyzer }) => ({ default: RoomVisionAnalyzer }))
);
const AiCoachView = lazy(() =>
  import("./components/AiCoachView").then(({ AiCoachView }) => ({ default: AiCoachView }))
);

const DEFAULT_PROFILE: FamilyProfile = {
  persona: "parent",
  experienceStyle: "calm",
  adults: 2,
  children: 1,
  seniors: 1,
  sensitivities: "Young child and older grandparent sensitive to winter morning haze",
  budget: "moderate",
  roomSizeSqFt: 180,
  hasPurifier: true,
  cookingFuel: "gas_chimney",
  windowSealing: "average",
  schoolDropoffTime: "07:45",
  workCommuteMode: "car",
  exerciseHabit: "morning_outdoor",
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>("overview");
  const [language, setLanguage] = useState<LanguageCode>(loadLanguage);
  const [profile, setProfile] = useState(() => loadProfile(DEFAULT_PROFILE));
  const [city, setCity] = useState(() => loadCity(PRESET_CITIES[0]));
  const [checklist, setChecklist] = useState(() =>
    loadChecklist(
      TRANSLATIONS.en.defaultChecklist.map((item, idx) => ({
        id: `def_${idx}`,
        title: item.title,
        category: item.category,
        completed: false,
        addedBy: "default",
      }))
    )
  );

  const [refreshCount, setRefreshCount] = useState(0);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [loadingAq, setLoadingAq] = useState<boolean>(true);
  const [aqError, setAqError] = useState<string | null>(null);

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);

  // City search dropdown state
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CityLocation[]>([]);
  const [searchingCities, setSearchingCities] = useState(false);
  const [citySearchError, setCitySearchError] = useState(false);
  const cityPickerRef = useRef<HTMLDivElement | null>(null);
  const cityTriggerRef = useRef<HTMLButtonElement>(null);

  const t = TRANSLATIONS[language];

  // Apply adaptive experience style to root container
  useEffect(() => {
    document.documentElement.setAttribute("data-style", profile.experienceStyle);
    savePreference(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    savePreference(STORAGE_KEYS.language, language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    savePreference(STORAGE_KEYS.city, city);
  }, [city]);

  useEffect(() => {
    savePreference(STORAGE_KEYS.checklist, checklist);
  }, [checklist]);

  // Close city picker on outside click
  useEffect(() => {
    const handleClickOutside = (ev: MouseEvent) => {
      if (cityPickerRef.current && !cityPickerRef.current.contains(ev.target as Node)) {
        setCityPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoadingAq(true);
    setAqError(null);
    setAirQuality(null);

    async function loadAirQuality() {
      try {
        const params = new URLSearchParams({
          lat: String(city.lat),
          lon: String(city.lon),
          name: city.name,
          region: city.region,
          country: city.country,
        });
        const res = await fetch(`/api/air-quality?${params}`, { signal });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to fetch air quality readings.");
        }
        if (!signal.aborted) setAirQuality(data as AirQualityData);
      } catch (err) {
        if (!signal.aborted) {
          setAqError(err instanceof Error ? err.message : "Unable to fetch air quality readings.");
        }
      } finally {
        if (!signal.aborted) setLoadingAq(false);
      }
    }

    void loadAirQuality();
    return () => controller.abort();
  }, [city, refreshCount]);

  useEffect(() => {
    const query = cityQuery.trim();
    setSearchResults([]);
    setCitySearchError(false);
    setSearchingCities(cityPickerOpen && query.length >= 2);
    if (!cityPickerOpen || query.length < 2) return;

    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, { signal });
        if (!res.ok) throw new Error("City search failed.");
        const data = await res.json();
        if (!signal.aborted && Array.isArray(data.results)) {
          setSearchResults(data.results.filter(isCityLocation));
        }
      } catch {
        if (!signal.aborted) setCitySearchError(true);
      } finally {
        if (!signal.aborted) setSearchingCities(false);
      }
    }, 280);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cityPickerOpen, cityQuery]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const customLoc: CityLocation = {
          id: "gps",
          name: "My Neighborhood",
          region: "",
          country: "",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setCity(customLoc);
        setCityPickerOpen(false);
        cityTriggerRef.current?.focus();
      },
      () => {
        setCityPickerOpen(false);
        cityTriggerRef.current?.focus();
      },
      { timeout: 8000 }
    );
  };

  const handleAddTask = (
    title: string,
    category: ChecklistItem["category"] = "indoor",
    addedBy: ChecklistItem["addedBy"] = "user"
  ) => {
    setChecklist((prev) => [
      {
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        category,
        completed: false,
        addedBy,
      },
      ...prev,
    ]);
  };

  const handleToggleTask = (id: string) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)));
  };

  const handleDeleteTask = (id: string) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateProfile = (patch: Partial<FamilyProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const navItems: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: t.nav.overview, icon: LayoutDashboard },
    { id: "routines", label: t.nav.routines, icon: CalendarClock },
    { id: "indoor", label: t.nav.indoor, icon: Home },
    { id: "scan", label: t.nav.scan, icon: Camera },
    { id: "coach", label: t.nav.coach, icon: MessageCircleHeart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--vc-bg)] text-[var(--vc-ink)] pb-20 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 vc-btn-primary rounded-lg px-4 py-2"
      >
        {{ en: "Skip to main content", hi: "मुख्य सामग्री पर जाएँ", pa: "ਮੁੱਖ ਸਮੱਗਰੀ 'ਤੇ ਜਾਓ" }[language]}
      </a>
      {/* Strict 3-Zone Top Navigation Bar Contract */}
      <header className="sticky top-0 z-30 bg-[var(--vc-surface)]/92 backdrop-blur-md border-b border-[var(--vc-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveNav("overview")}
            className="font-display text-xl font-semibold tracking-tight text-[var(--vc-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 Concise Single-Line Text Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setActiveNav(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    active
                      ? "text-[var(--vc-ink)] border-[var(--vc-accent)]"
                      : "text-[var(--vc-ink-muted)] border-transparent hover:text-[var(--vc-ink)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="vc-btn-primary px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Mic className="w-4 h-4" />
              <span>{t.nav.askVoice}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Workspace Utility Controls (City Selector, Language Segmented Switch, Family & Style) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* City Search & Geolocation Picker */}
          <div
            className="relative"
            ref={cityPickerRef}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !cityPickerOpen) return;
              event.preventDefault();
              setCityPickerOpen(false);
              cityTriggerRef.current?.focus();
            }}
          >
            <button
              type="button"
              ref={cityTriggerRef}
              aria-expanded={cityPickerOpen}
              aria-controls={cityPickerOpen ? "city-picker" : undefined}
              onClick={() => setCityPickerOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--vc-border)] bg-[var(--vc-surface)] hover:bg-[var(--vc-surface-subtle)] text-sm font-medium text-[var(--vc-ink)] transition-colors min-h-[42px] whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 text-[var(--vc-accent)] shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-[260px]">
                {city.name}
                {city.country ? `, ${city.country}` : ""}
              </span>
            </button>

            {cityPickerOpen && (
              <div id="city-picker" className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--vc-surface)] border border-[var(--vc-border)] shadow-xl z-40 p-3 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[var(--vc-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    aria-label={t.utility.searchCity}
                    placeholder={t.utility.searchCity}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-[var(--vc-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--vc-accent)]/30"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-[var(--vc-accent)] hover:bg-[var(--vc-surface-subtle)] inline-flex items-center gap-2"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>{t.utility.useMyLocation}</span>
                </button>

                <div className="max-h-56 overflow-y-auto divide-y divide-[var(--vc-border)]">
                  {searchingCities ? (
                    <p role="status" className="py-3 text-center text-xs text-[var(--vc-ink-muted)]">Searching...</p>
                  ) : citySearchError ? (
                    <p role="status" className="py-3 text-center text-xs text-[var(--vc-ink-muted)]">City search is unavailable. Try again.</p>
                  ) : (cityQuery.trim().length >= 2 ? searchResults : PRESET_CITIES).length === 0 ? (
                    <p role="status" className="py-3 text-center text-xs text-[var(--vc-ink-muted)]">No matching cities found.</p>
                  ) : (
                    (cityQuery.trim().length >= 2 ? searchResults : PRESET_CITIES).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCity(item);
                          setCityPickerOpen(false);
                          setCityQuery("");
                          cityTriggerRef.current?.focus();
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[var(--vc-surface-subtle)] transition-colors"
                      >
                        <p className="text-sm font-medium text-[var(--vc-ink)]">{item.name}</p>
                        <p className="text-xs text-[var(--vc-ink-muted)]">
                          {[item.region, item.country].filter(Boolean).join(", ")}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Controls: Multilingual Switch + Personalize Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center p-1 rounded-xl bg-[var(--vc-surface-subtle)] border border-[var(--vc-border)]">
              {(
                [
                  { code: "en", label: "EN" },
                  { code: "hi", label: "हिन्दी" },
                  { code: "pa", label: "ਪੰਜਾਬੀ" },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  lang={lang.code}
                  aria-pressed={language === lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[32px] ${
                    language === lang.code
                      ? "bg-white text-[var(--vc-ink)] shadow-xs"
                      : "text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPersonalizeOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--vc-border)] bg-[var(--vc-surface)] hover:bg-[var(--vc-surface-subtle)] text-xs sm:text-sm font-medium text-[var(--vc-ink)] transition-colors min-h-[42px] whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-[var(--vc-accent)]" />
              <span>{t.utility.personalize}</span>
            </button>
          </div>
        </div>

        {/* Active View */}
        {activeNav === "overview" && (
          <OverviewDashboard
            airQuality={airQuality}
            loading={loadingAq}
            error={aqError}
            onRefresh={() => setRefreshCount((count) => count + 1)}
            profile={profile}
            language={language}
            t={t}
            checklist={checklist}
            onToggleTask={handleToggleTask}
            onAddTask={(title, cat) => handleAddTask(title, cat, "user")}
            onDeleteTask={handleDeleteTask}
            onNavigate={setActiveNav}
          />
        )}

        <Suspense fallback={<p role="status" className="vc-surface p-6">{t.utility.loading}</p>}>
          {activeNav === "routines" && (
            <RoutinesPlanner
              airQuality={airQuality}
              profile={profile}
              language={language}
              t={t}
              onAddTask={handleAddTask}
            />
          )}

          {activeNav === "indoor" && (
            <IndoorAirAssistant
              airQuality={airQuality}
              profile={profile}
              language={language}
              t={t}
              onAddTask={handleAddTask}
            />
          )}

          {activeNav === "scan" && (
            <RoomVisionAnalyzer
              airQuality={airQuality}
              profile={profile}
              language={language}
              t={t}
              onAddTask={handleAddTask}
            />
          )}

          {activeNav === "coach" && (
            <AiCoachView
              airQuality={airQuality}
              profile={profile}
              language={language}
              t={t}
              checklist={checklist}
              messages={coachMessages}
              onAppendMessages={(newMsgs) => setCoachMessages((prev) => [...prev, ...newMsgs])}
              onAddTask={handleAddTask}
            />
          )}
        </Suspense>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden md:block border-t border-[var(--vc-border)] mt-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--vc-ink-muted)]">
          <span>VayuCare · {t.tagline}</span>
          <span>Air quality data: Open-Meteo / CAMS · Supportive wellness guidance, not medical advice</span>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Tab Bar (Compact 56px height to respect <=15% sticky surface cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--vc-surface)]/95 backdrop-blur-md border-t border-[var(--vc-border)] grid grid-cols-5 h-14"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] ${
                active ? "text-[var(--vc-accent)]" : "text-[var(--vc-ink-muted)]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Slide-Over Drawers */}
      <VoiceAssistantDrawer
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        airQuality={airQuality}
        profile={profile}
        language={language}
        t={t}
        checklist={checklist}
        onAddTask={handleAddTask}
      />

      <PersonalizeDrawer
        open={personalizeOpen}
        onClose={() => setPersonalizeOpen(false)}
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
      />
    </div>
  );
}
