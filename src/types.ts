export type LanguageCode = "en" | "hi" | "pa";

export type PersonaId =
  | "parent"
  | "professional"
  | "organizer"
  | "budget"
  | "first_timer";

export type ExperienceStyleId =
  | "calm"
  | "data"
  | "minimal"
  | "playful"
  | "wellness";

export type BudgetTier = "zero_low" | "moderate" | "flexible";

export type NavSection =
  | "overview"
  | "routines"
  | "indoor"
  | "scan"
  | "coach";

export type PlanType =
  | "daily_routine"
  | "weekly_wellness"
  | "commute_plan"
  | "indoor_checklist"
  | "budget_upgrade"
  | "winter_preparedness";

export interface CityLocation {
  id: string;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}

export interface HourlyPoint {
  time: string;
  aqi: number;
  pm25: number;
  pm10: number;
  tempC: number;
  windKmh: number;
}

export interface DailyHistoryPoint {
  date: string;
  avgAqi: number;
  minAqi: number;
  maxAqi: number;
  avgPm25: number;
  avgPm10: number;
  peakHour: string;
}

export interface AirQualityData {
  location: CityLocation & { timezone: string };
  measuredAt: string;
  fetchedAt: string;
  source: string;
  current: {
    aqi: number;
    europeanAqi: number;
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    so2: number;
    co: number;
  };
  weather: {
    tempC: number;
    humidity: number;
    windKmh: number;
    pressureHpa: number;
    weatherCode: number;
    inversionRisk: "low" | "moderate" | "high";
  };
  forecast: {
    hourly: HourlyPoint[];
    bestWindowHour: string;
    bestWindowAqi: number;
    peakHour: string;
    peakAqi: number;
    improvingSoon: boolean;
  };
  history7d?: DailyHistoryPoint[];
}

export interface FamilyProfile {
  persona: PersonaId;
  experienceStyle: ExperienceStyleId;
  adults: number;
  children: number;
  seniors: number;
  sensitivities: string;
  budget: BudgetTier;
  roomSizeSqFt: number;
  hasPurifier: boolean;
  cookingFuel: "gas_chimney" | "gas_no_chimney" | "induction";
  windowSealing: "well_sealed" | "average" | "drafty";
  schoolDropoffTime: string;
  workCommuteMode: "car" | "public_transit" | "walk_cycle" | "wfh";
  exerciseHabit: "morning_outdoor" | "evening_outdoor" | "indoor";
}

export interface ChecklistItem {
  id: string;
  title: string;
  category: "indoor" | "outdoor" | "maintenance" | "commute";
  completed: boolean;
  addedBy?: "default" | "user" | "ai" | "voice";
}

export interface GeneratedPlanSection {
  timeOrPhase: string;
  heading: string;
  guidance: string;
  lowEmissionTip: string;
  actions: string[];
}

export interface GeneratedPlan {
  planType: PlanType;
  generatedAt: string;
  title: string;
  overview: string;
  safestWindowNote: string;
  sections: GeneratedPlanSection[];
  checklistTasks: string[];
  guidanceDisclaimer: string;
}

export interface RoomAnalysisResult {
  roomSummary: string;
  visibleObservations: string[];
  purifierPlacement: {
    recommendedSpot: string;
    reasoning: string;
  };
  practicalImprovements: Array<{
    title: string;
    action: string;
    costLevel: string;
  }>;
  whatVisionCanDetermine: string;
  whatVisionCannotDetermine: string;
  suggestedChecklistTask: string;
}

export interface CoachStructuredReply {
  summary: string;
  prioritySteps: Array<{
    title: string;
    detail: string;
    evidenceType: "proven" | "lifestyle" | string;
  }>;
  suggestedTask?: string;
  cautionNote?: string;
  followUpQuestions?: string[];
}

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  structured?: CoachStructuredReply;
  timestamp: string;
}

export interface VoiceTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  addedTask?: string;
  timestamp: string;
}
