import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "35mb" }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getLanguageName(lang: string): string {
  if (lang === "hi") return "Hindi (written naturally in Devanagari script, warm everyday urban family Hindi)";
  if (lang === "pa") return "Punjabi (written naturally in Gurmukhi script, warm everyday family Punjabi)";
  return "English (warm, clear, supportive everyday language)";
}

function getStyleTone(style: string, persona: string): string {
  const styleMap: Record<string, string> = {
    calm: "Calm, reassuring, gentle, and stress-free. Never alarming or clinical.",
    data: "Informative, structured, and precise with clear numbers and practical reasoning.",
    minimal: "Brief, crisp, and ultra-practical with short bullet-style clarity.",
    playful: "Warm, encouraging, family-friendly, and uplifting for parents and kids.",
    wellness: "Thoughtful, holistic, and serene family wellness tone.",
  };
  const personaMap: Record<string, string> = {
    parent: "Focus on protecting children, school commutes, safe play, and bedtime bedroom air.",
    professional: "Prioritize fast decisions, commute timing, work-home transitions, and time efficiency.",
    organizer: "Support coordinated care across children, adults, and older family members.",
    budget: "Emphasize zero-cost and low-cost high-impact measures before paid gadgets.",
    first_timer: "Explain air quality concepts in plain everyday language without jargon.",
  };
  return `${styleMap[style] || styleMap.calm} ${personaMap[persona] || personaMap.parent}`;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("400") || msg.includes("403") || msg.includes("API_KEY")) {
        throw err;
      }
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY") || raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 503,
      message: "AI assistant is temporarily unavailable. Please verify the Gemini API key in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "The AI assistant is experiencing high demand. Please try again in a moment.",
    };
  }
  return {
    status: 500,
    message: "Could not complete the AI request right now. Please try again.",
  };
}

// ---------------------------------------------------------------------------
// 1. Real-Time Geocoding Proxy (Open-Meteo Geocoding API)
// ---------------------------------------------------------------------------
app.get("/api/geocode", async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();
    if (!query || query.length < 2) {
      return res.json({ results: [] });
    }
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
    const upstream = await fetch(url);
    if (!upstream.ok) {
      return res.status(502).json({ error: "Location search service unavailable." });
    }
    const data = (await upstream.json()) as {
      results?: Array<{
        id: number;
        name: string;
        latitude: number;
        longitude: number;
        country?: string;
        admin1?: string;
      }>;
    };
    const results = (data.results || []).map((item) => ({
      id: `${item.latitude.toFixed(3)},${item.longitude.toFixed(3)}`,
      name: item.name,
      region: item.admin1 || "",
      country: item.country || "",
      lat: item.latitude,
      lon: item.longitude,
    }));
    res.json({ results });
  } catch (err) {
    console.error("Geocode error:", err);
    res.status(500).json({ error: "Unable to search locations right now." });
  }
});

// ---------------------------------------------------------------------------
// 2. Real-Time Air Quality & Weather Proxy (Open-Meteo APIs)
// ---------------------------------------------------------------------------
app.get("/api/air-quality", async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const name = String(req.query.name || "New Delhi");
    const region = String(req.query.region || "");
    const country = String(req.query.country || "");

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return res.status(400).json({ error: "Valid latitude and longitude are required." });
    }

    const aqUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide` +
      `&hourly=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone` +
      `&past_days=7&forecast_days=2&timezone=auto`;

    const wxUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,surface_pressure` +
      `&hourly=temperature_2m,wind_speed_10m` +
      `&forecast_days=2&timezone=auto`;

    const [aqRes, wxRes] = await Promise.all([fetch(aqUrl), fetch(wxUrl)]);
    if (!aqRes.ok || !wxRes.ok) {
      return res.status(502).json({ error: "Live air quality data provider is temporarily unavailable." });
    }

    const aqJson = (await aqRes.json()) as {
      timezone?: string;
      current?: {
        time: string;
        us_aqi: number | null;
        european_aqi: number | null;
        pm2_5: number | null;
        pm10: number | null;
        nitrogen_dioxide: number | null;
        ozone: number | null;
        sulphur_dioxide: number | null;
        carbon_monoxide: number | null;
      };
      hourly?: {
        time: string[];
        us_aqi: Array<number | null>;
        pm2_5: Array<number | null>;
        pm10: Array<number | null>;
      };
    };

    const wxJson = (await wxRes.json()) as {
      current?: {
        time: string;
        temperature_2m: number | null;
        relative_humidity_2m: number | null;
        wind_speed_10m: number | null;
        wind_direction_10m: number | null;
        weather_code: number | null;
        surface_pressure: number | null;
      };
      hourly?: {
        time: string[];
        temperature_2m: Array<number | null>;
        wind_speed_10m: Array<number | null>;
      };
    };

    const currentTimeStr = aqJson.current?.time || new Date().toISOString();
    const hourlyTimes = aqJson.hourly?.time || [];
    const wxHourlyTimes = wxJson.hourly?.time || [];
    const wxIndexByTime = new Map<string, number>();
    wxHourlyTimes.forEach((t, idx) => wxIndexByTime.set(t, idx));

    const startIndex = Math.max(
      0,
      hourlyTimes.findIndex((t) => t >= currentTimeStr.slice(0, 13))
    );

    const hourly = [];
    for (let i = startIndex; i < Math.min(startIndex + 24, hourlyTimes.length); i++) {
      const t = hourlyTimes[i];
      const wxIdx = wxIndexByTime.get(t);
      hourly.push({
        time: t,
        aqi: Math.round(aqJson.hourly?.us_aqi?.[i] ?? aqJson.current?.us_aqi ?? 0),
        pm25: Number((aqJson.hourly?.pm2_5?.[i] ?? aqJson.current?.pm2_5 ?? 0).toFixed(1)),
        pm10: Number((aqJson.hourly?.pm10?.[i] ?? aqJson.current?.pm10 ?? 0).toFixed(1)),
        tempC:
          (wxIdx !== undefined ? wxJson.hourly?.temperature_2m?.[wxIdx] : undefined) ??
          wxJson.current?.temperature_2m ??
          18,
        windKmh:
          (wxIdx !== undefined ? wxJson.hourly?.wind_speed_10m?.[wxIdx] : undefined) ??
          wxJson.current?.wind_speed_10m ??
          6,
      });
    }

    // Aggregate past 7 days of historical hourly observations by calendar day
    const currentHourPrefix = currentTimeStr.slice(0, 13);
    const dayBuckets = new Map<
      string,
      { aqiVals: number[]; pm25Vals: number[]; pm10Vals: number[]; peakAqi: number; peakHour: string }
    >();

    for (let i = 0; i < hourlyTimes.length; i++) {
      const t = hourlyTimes[i];
      if (t.slice(0, 13) > currentHourPrefix) break;
      const rawAqi = aqJson.hourly?.us_aqi?.[i];
      if (rawAqi === null || rawAqi === undefined) continue;
      const aqiVal = Math.round(rawAqi);
      const dayKey = t.slice(0, 10);
      const pm25Val = aqJson.hourly?.pm2_5?.[i];
      const pm10Val = aqJson.hourly?.pm10?.[i];

      let bucket = dayBuckets.get(dayKey);
      if (!bucket) {
        bucket = { aqiVals: [], pm25Vals: [], pm10Vals: [], peakAqi: -1, peakHour: t };
        dayBuckets.set(dayKey, bucket);
      }
      bucket.aqiVals.push(aqiVal);
      if (pm25Val !== null && pm25Val !== undefined) bucket.pm25Vals.push(pm25Val);
      if (pm10Val !== null && pm10Val !== undefined) bucket.pm10Vals.push(pm10Val);
      if (aqiVal > bucket.peakAqi) {
        bucket.peakAqi = aqiVal;
        bucket.peakHour = t;
      }
    }

    const sortedDays = Array.from(dayBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7);

    const history7d = sortedDays.map(([date, bucket]) => {
      const avgAqi = Math.round(bucket.aqiVals.reduce((sum, v) => sum + v, 0) / bucket.aqiVals.length);
      const minAqi = Math.min(...bucket.aqiVals);
      const maxAqi = Math.max(...bucket.aqiVals);
      const avgPm25 =
        bucket.pm25Vals.length > 0
          ? Number((bucket.pm25Vals.reduce((sum, v) => sum + v, 0) / bucket.pm25Vals.length).toFixed(1))
          : 0;
      const avgPm10 =
        bucket.pm10Vals.length > 0
          ? Number((bucket.pm10Vals.reduce((sum, v) => sum + v, 0) / bucket.pm10Vals.length).toFixed(1))
          : 0;
      return {
        date,
        avgAqi,
        minAqi,
        maxAqi,
        avgPm25,
        avgPm10,
        peakHour: bucket.peakHour,
      };
    });

    // Find safest 2-hour daytime outdoor window (07:00 - 19:00) and worst peak hour
    const daytimeHours = hourly.filter((h) => {
      const hr = Number(h.time.slice(11, 13));
      return hr >= 7 && hr <= 19;
    });
    const candidates = daytimeHours.length > 0 ? daytimeHours : hourly;
    let bestHour = candidates[0] || { time: currentTimeStr, aqi: Math.round(aqJson.current?.us_aqi ?? 50), pm25: 0 };
    let peakHour = hourly[0] || bestHour;

    for (const h of candidates) {
      if (h.aqi < bestHour.aqi) bestHour = h;
    }
    for (const h of hourly) {
      if (h.aqi > peakHour.aqi) peakHour = h;
    }

    const windSpeed = wxJson.current?.wind_speed_10m ?? 6;
    const tempC = wxJson.current?.temperature_2m ?? 16;
    const inversionRisk =
      windSpeed < 7 && tempC < 18
        ? "high"
        : windSpeed < 12 && tempC < 22
          ? "moderate"
          : "low";

    const currentAqi = Math.round(aqJson.current?.us_aqi ?? hourly[0]?.aqi ?? 0);
    const nextSixHours = hourly.slice(1, 7);
    const minUpcoming = nextSixHours.length > 0 ? Math.min(...nextSixHours.map((h) => h.aqi)) : currentAqi;
    const improvingSoon = currentAqi - minUpcoming >= 20;

    res.json({
      location: { name, region, country, lat, lon, timezone: aqJson.timezone || "auto" },
      measuredAt: currentTimeStr,
      fetchedAt: new Date().toISOString(),
      source: "Open-Meteo / CAMS Global Atmospheric Composition",
      current: {
        aqi: currentAqi,
        europeanAqi: Math.round(aqJson.current?.european_aqi ?? 0),
        pm25: Number((aqJson.current?.pm2_5 ?? 0).toFixed(1)),
        pm10: Number((aqJson.current?.pm10 ?? 0).toFixed(1)),
        no2: Number((aqJson.current?.nitrogen_dioxide ?? 0).toFixed(1)),
        o3: Number((aqJson.current?.ozone ?? 0).toFixed(1)),
        so2: Number((aqJson.current?.sulphur_dioxide ?? 0).toFixed(1)),
        co: Number((aqJson.current?.carbon_monoxide ?? 0).toFixed(0)),
      },
      weather: {
        tempC: Number((wxJson.current?.temperature_2m ?? 0).toFixed(1)),
        humidity: Math.round(wxJson.current?.relative_humidity_2m ?? 0),
        windKmh: Number((wxJson.current?.wind_speed_10m ?? 0).toFixed(1)),
        pressureHpa: Math.round(wxJson.current?.surface_pressure ?? 1013),
        weatherCode: wxJson.current?.weather_code ?? 0,
        inversionRisk,
      },
      forecast: {
        hourly,
        bestWindowHour: bestHour.time,
        bestWindowAqi: bestHour.aqi,
        peakHour: peakHour.time,
        peakAqi: peakHour.aqi,
        improvingSoon,
      },
      history7d,
    });
  } catch (err) {
    console.error("Air quality route error:", err);
    res.status(500).json({ error: "Unable to load live air quality measurements." });
  }
});

// ---------------------------------------------------------------------------
// 3. AI Family Air-Quality Coach
// ---------------------------------------------------------------------------
app.post("/api/ai/coach", async (req, res) => {
  try {
    const { question, history = [], airQuality, profile, checklist = [], language = "en" } = req.body || {};
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Please enter a question." });
    }

    const ai = getAiClient();
    const systemInstruction = `You are VayuCare, a warm, trustworthy, evidence-based urban air quality and family wellness coach helping families stay comfortable and reduce exposure during severe winter smog.

Communication rules:
- Respond ONLY in ${getLanguageName(language)}.
- Tone & Persona: ${getStyleTone(profile?.experienceStyle || "calm", profile?.persona || "parent")}
- Prioritize clear, actionable, prioritized advice instead of overwhelming technical data.
- Clearly distinguish real-time measurements, forecasts, and practical suggestions.
- Never present estimates as guaranteed medical safety assessments. When AQI is high (>150), gently encourage following local public-health advisories and consulting a doctor for respiratory symptoms.
- Never make unsupported claims about houseplants cleaning severe urban smog or unverified DIY hacks; clearly label optional lifestyle choices vs scientifically proven steps (HEPA filtration, source control, well-fitted N95/KF94 masks, exhaust ventilation).
- Respect the household's budget tier (${profile?.budget || "moderate"}) and suggest practical low-cost steps whenever helpful.

Current Live Air Quality & Weather Context:
${JSON.stringify(airQuality || {})}

Family & Home Profile:
${JSON.stringify(profile || {})}

Current Family Checklist:
${JSON.stringify(checklist.slice(0, 12))}`;

    const conversationText = [
      ...history.slice(-6).map((m: { role: string; text: string }) => `${m.role === "user" ? "Family" : "VayuCare"}: ${m.text}`),
      `Family: ${question}`,
    ].join("\n\n");

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: conversationText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "A warm, reassuring 1-2 sentence headline answer directly answering the family's question.",
              },
              prioritySteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    evidenceType: {
                      type: Type.STRING,
                      description: "Either 'proven' or 'lifestyle'",
                    },
                  },
                },
                description: "2 to 4 prioritized practical actions tailored to this family.",
              },
              suggestedTask: {
                type: Type.STRING,
                description: "Optional single short actionable checklist item the family could add today, or empty string.",
              },
              cautionNote: {
                type: Type.STRING,
                description: "Brief non-alarming note distinguishing real-time vs forecast or reminding to follow local public-health guidance when relevant.",
              },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 natural short follow-up questions in the selected language.",
              },
            },
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || "{}").trim());
    res.json(parsed);
  } catch (err) {
    console.error("Coach AI error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// 4. AI-Generated Daily, Weekly, Commute, Indoor, Budget & Winter Plans
// ---------------------------------------------------------------------------
app.post("/api/ai/plan", async (req, res) => {
  try {
    const { planType = "daily_routine", airQuality, profile, language = "en" } = req.body || {};

    const planDescriptions: Record<string, string> = {
      daily_routine: "A realistic Morning, Afternoon, and Evening low-exposure family routine timed around today's live AQI and hourly forecast windows, including safest outdoor window, indoor exercise swap, and low-emission errand tips.",
      weekly_wellness: "A 7-day flexible family wellness and low-emission habit plan designed for winter smog season, covering commute habits, weekend outings, indoor air hygiene, and family energy.",
      commute_plan: "A practical school drop-off, work commute, and errand plan recommending lower-exposure side-street/green-corridor routes, carpooling/transit/errand-bundling to cut emissions, and mask/timing advice.",
      indoor_checklist: "A step-by-step indoor air improvement checklist covering window timing, cooking exhaust, cleaning habits, purifier placement, filter upkeep, and sealing drafts.",
      budget_upgrade: "A budget-conscious home air-quality upgrade roadmap prioritized from free zero-cost actions to affordable essentials (masks, draft strips, kitchen exhaust habits, right-sized HEPA).",
      winter_preparedness: "A complete winter smog preparedness plan covering severe-smog days (AQI 250+), family kit essentials, school/elder readiness, and calm emergency routines aligned with public-health guidance.",
    };

    const ai = getAiClient();
    const systemInstruction = `You are VayuCare, creating a practical, supportive, realistic family air-quality plan.
- Respond ONLY in ${getLanguageName(language)}.
- Tone & Persona: ${getStyleTone(profile?.experienceStyle || "calm", profile?.persona || "parent")}
- Tailor specifically to the family's location, live AQI, hourly forecast, household members, home characteristics, routine, and budget (${profile?.budget || "moderate"}).
- Distinguish scientifically proven actions from optional lifestyle suggestions. Do not make unsupported claims about houseplants removing winter smog.
- Never promise guaranteed health safety; gently remind users to check local public-health advisories during severe pollution.`;

    const prompt = `Generate the following plan type: ${planType}
Objective: ${planDescriptions[planType] || planDescriptions.daily_routine}

Live Air Quality & Forecast:
${JSON.stringify(airQuality || {})}

Family & Home Profile:
${JSON.stringify(profile || {})}`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              overview: { type: Type.STRING, description: "Warm 2-sentence overview explaining why this plan fits today's conditions." },
              safestWindowNote: { type: Type.STRING, description: "Brief note on best time window or key timing strategy based on forecast." },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeOrPhase: { type: Type.STRING, description: "e.g., Morning (7:00–10:00 AM), Day 1–2, Free Zero-Cost Tier, etc." },
                    heading: { type: Type.STRING },
                    guidance: { type: Type.STRING },
                    lowEmissionTip: { type: Type.STRING, description: "Practical low-emission or exposure-reduction tip." },
                    actions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                },
              },
              checklistTasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "4 to 6 short, checkable tasks the user can add directly to their daily checklist.",
              },
              guidanceDisclaimer: { type: Type.STRING },
            },
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || "{}").trim());
    res.json({ planType, generatedAt: new Date().toISOString(), ...parsed });
  } catch (err) {
    console.error("Plan AI error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// 5. Photo & Short Video Indoor Air Analysis (AI Vision)
// ---------------------------------------------------------------------------
app.post("/api/ai/analyze-room", async (req, res) => {
  try {
    const { mediaBase64, mimeType, roomType = "bedroom", userNote = "", airQuality, profile, language = "en" } = req.body || {};

    if (!mediaBase64 || !mimeType) {
      return res.status(400).json({ error: "Please upload a photo or short video first." });
    }
    if (!mimeType.startsWith("image/") && !mimeType.startsWith("video/")) {
      return res.status(400).json({ error: "Only photo (JPG, PNG, WebP) or short video (MP4, WebM) files are supported." });
    }

    const ai = getAiClient();
    const systemInstruction = `You are VayuCare's visual indoor air-quality advisor.
- Respond ONLY in ${getLanguageName(language)}.
- Tone: Calm, practical, supportive, nonjudgmental, and budget-aware (${profile?.budget || "moderate"}).
- STRICT HONESTY RULES:
  1. Only describe layout features, windows, curtains, vents, cooking appliances, air purifiers, fabrics, or visible dust/smoke sources actually visible in the uploaded photo or video.
  2. NEVER claim to measure PM2.5, AQI, VOCs, carbon monoxide, mold spores, or invisible pollutants from a photo or video.
  3. NEVER diagnose medical conditions or declare a room guaranteed safe.
  4. Always clearly explain both what visual inspection CAN identify (airflow clearance, purifier placement, window sealing opportunities, visible dust traps, cooking exhaust setup) and what it CANNOT determine (invisible fine particles or gases, which require a physical sensor).
  5. Do not claim houseplants meaningfully clear winter smog.`;

    const prompt = `Analyze this uploaded ${mimeType.startsWith("video/") ? "short video" : "photo"} of a family's ${roomType}.
User note: ${userNote || "None provided"}
Current outdoor AQI: ${airQuality?.current?.aqi ?? "Unknown"} (${airQuality?.location?.name || "City"})
Household budget: ${profile?.budget || "moderate"}
Family sensitivities: ${profile?.sensitivities || "General family wellness"}`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: mediaBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roomSummary: { type: Type.STRING, description: "Calm 2-sentence description of the visible room layout and ventilation setup." },
              visibleObservations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 5 specific visual observations about windows, airflow, furniture clearance, cooking/heating fixtures, or visible dust traps.",
              },
              purifierPlacement: {
                type: Type.OBJECT,
                properties: {
                  recommendedSpot: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
              },
              practicalImprovements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    action: { type: Type.STRING },
                    costLevel: { type: Type.STRING, description: "Free, Low-cost, or Moderate" },
                  },
                },
              },
              whatVisionCanDetermine: { type: Type.STRING },
              whatVisionCannotDetermine: { type: Type.STRING },
              suggestedChecklistTask: { type: Type.STRING },
            },
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || "{}").trim());
    res.json(parsed);
  } catch (err) {
    console.error("Room analysis error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// 6. Hands-Free Voice Transcription (gemini-3.5-transcribe)
// ---------------------------------------------------------------------------
app.post("/api/ai/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType = "audio/webm", language = "en" } = req.body || {};
    if (!audioBase64) {
      return res.status(400).json({ error: "No audio recording provided." });
    }
    const ai = getAiClient();
    const langHint = language === "hi" ? "Hindi or Hinglish" : language === "pa" ? "Punjabi or English" : "English";

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe the spoken audio accurately in ${langHint}. Return only the clean transcript text without commentary.`,
            },
          ],
        },
      })
    );

    res.json({ transcript: (response.text || "").trim() });
  } catch (err) {
    console.error("Transcribe error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// 7. Hands-Free Conversational Voice Assistant (with Task Extraction)
// ---------------------------------------------------------------------------
app.post("/api/ai/voice", async (req, res) => {
  try {
    const { transcript, history = [], airQuality, profile, checklist = [], language = "en" } = req.body || {};
    if (!transcript || typeof transcript !== "string") {
      return res.status(400).json({ error: "No voice input received." });
    }

    const ai = getAiClient();
    const pendingTasks = checklist.filter((t: { completed: boolean }) => !t.completed).map((t: { title: string }) => t.title);

    const systemInstruction = `You are VayuCare's hands-free voice companion for urban families during winter smog.
- Respond ONLY in ${getLanguageName(language)}.
- Keep your spokenReply concise, warm, natural for being read aloud (2 to 4 clear sentences, no markdown bullets, no asterisks, no symbols).
- Tone: ${getStyleTone(profile?.experienceStyle || "calm", profile?.persona || "parent")}
- If the user asks to add a reminder or task (e.g., "replace air purifier filter", "buy N95 masks", "close windows at 6pm"), populate taskToAdd with a clean short task title and confirm it warmly in spokenReply. Otherwise set taskToAdd to empty string "".
- If the user asks what is left to do for indoor air, summarize the pending tasks below naturally.
- If the user speaks their daily schedule, give immediate tailored timing recommendations around the forecast safest outdoor window.
- Never claim guaranteed safety; remain reassuring and practical.

Live Air Quality:
${JSON.stringify(airQuality || {})}

Family Profile:
${JSON.stringify(profile || {})}

Pending Checklist Tasks:
${JSON.stringify(pendingTasks)}`;

    const conversation = [
      ...history.slice(-6).map((m: { role: string; text: string }) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`),
      `User: ${transcript}`,
    ].join("\n");

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: conversation,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              spokenReply: {
                type: Type.STRING,
                description: "Natural, warm spoken response ready for text-to-speech in the selected language.",
              },
              taskToAdd: {
                type: Type.STRING,
                description: "New checklist task to add if the user requested one, otherwise empty string.",
              },
              taskCategory: {
                type: Type.STRING,
                description: "One of: indoor, outdoor, maintenance, commute",
              },
            },
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || "{}").trim());
    res.json(parsed);
  } catch (err) {
    console.error("Voice AI error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// 8. Text-to-Speech (gemini-3.8-flash-lite-tts)
// ---------------------------------------------------------------------------
app.post("/api/ai/tts", async (req, res) => {
  try {
    const { text, language = "en", style = "calm" } = req.body || {};
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required for speech playback." });
    }

    const ai = getAiClient();
    const cleanText = text.replace(/[*#_`]/g, "").slice(0, 1200);
    const voiceStyle =
      style === "playful"
        ? "Warm, cheerful, family-friendly companion"
        : style === "data"
          ? "Clear, composed, articulate wellness advisor"
          : "Calm, gentle, reassuring family wellness companion";

    const langHint = language === "hi" ? "Speak naturally in Hindi." : language === "pa" ? "Speak naturally in Punjabi." : "Speak naturally in warm clear English.";

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: `${voiceStyle}. ${langHint}`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      })
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: "Could not synthesize audio." });
    }

    res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
  } catch (err) {
    console.error("TTS error:", err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------------------------------------------------------------------
// Static / Vite Dev Middleware
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VayuCare server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
