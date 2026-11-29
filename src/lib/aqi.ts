import type { AirQualityData, FamilyProfile, LanguageCode } from "../types";

export interface AqiDescriptor {
  level: "good" | "moderate" | "sensitive" | "unhealthy" | "very_unhealthy" | "hazardous";
  label: Record<LanguageCode, string>;
  meaning: Record<LanguageCode, string>;
  nextStep: Record<LanguageCode, string>;
  textClass: string;
  barColor: string;
  softBg: string;
}

export function getAqiDescriptor(aqi: number): AqiDescriptor {
  if (aqi <= 50) {
    return {
      level: "good",
      label: { en: "Good Air", hi: "अच्छी हवा", pa: "ਵਧੀਆ ਹਵਾ" },
      meaning: {
        en: "Air is clean and comfortable for outdoor play, walks, and fresh cross-ventilation.",
        hi: "हवा साफ और आरामदायक है। बाहर सैर, बच्चों के खेलने और खिड़कियां खोलने के लिए बढ़िया समय है।",
        pa: "ਹਵਾ ਸਾਫ਼ ਅਤੇ ਆਰਾਮਦਾਇਕ ਹੈ। ਬਾਹਰ ਸੈਰ ਕਰਨ, ਖੇਡਣ ਅਤੇ ਖਿੜਕੀਆਂ ਖੋਲ੍ਹਣ ਲਈ ਵਧੀਆ ਸਮਾਂ ਹੈ।",
      },
      nextStep: {
        en: "Open opposite windows for 15–20 minutes to refresh bedrooms naturally.",
        hi: "कमरों में ताज़ी हवा के लिए 15–20 मिनट तक आमने-सामने की खिड़कियां खोलें।",
        pa: "ਕਮਰਿਆਂ ਵਿੱਚ ਤਾਜ਼ੀ ਹਵਾ ਲਈ 15–20 ਮਿੰਟ ਲਈ ਖਿੜਕੀਆਂ ਖੋਲ੍ਹੋ।",
      },
      textClass: "text-emerald-700",
      barColor: "#15803d",
      softBg: "bg-emerald-50/90 border-emerald-200/80",
    };
  }
  if (aqi <= 100) {
    return {
      level: "moderate",
      label: { en: "Moderate", hi: "मध्यम", pa: "ਦਰਮਿਆਨੀ" },
      meaning: {
        en: "Acceptable for most daily routines; children or sensitive elders may feel mild irritation during long outdoor effort.",
        hi: "ज़्यादातर दैनिक कामों के लिए ठीक है; संवेदनशील बच्चों या बुजुर्गों को लंबे समय तक बाहर रहने पर हल्की असुविधा हो सकती है।",
        pa: "ਜ਼ਿਆਦਾਤਰ ਰੋਜ਼ਾਨਾ ਕੰਮਾਂ ਲਈ ਠੀਕ ਹੈ; ਸੰਵੇਦਨਸ਼ੀਲ ਬੱਚਿਆਂ ਜਾਂ ਬਜ਼ੁਰਗਾਂ ਨੂੰ ਲੰਬੇ ਸਮੇਂ ਬਾਹਰ ਰਹਿਣ ਤੇ ਥੋੜ੍ਹੀ ਦਿੱਕਤ ਹੋ ਸਕਦੀ ਹੈ।",
      },
      nextStep: {
        en: "Favor quieter side streets over main traffic corridors and ventilate briefly at midday.",
        hi: "मुख्य सड़कों की बजाय शांत गलियां चुनें और दोपहर में थोड़ी देर खिड़की खोलें।",
        pa: "ਮੁੱਖ ਸੜਕਾਂ ਦੀ ਥਾਂ ਸ਼ਾਂਤ ਗਲੀਆਂ ਚੁਣੋ ਅਤੇ ਦੁਪਹਿਰ ਵੇਲੇ ਥੋੜ੍ਹੀ ਦੇਰ ਹਵਾਦਾਰੀ ਕਰੋ।",
      },
      textClass: "text-amber-700",
      barColor: "#b45309",
      softBg: "bg-amber-50/90 border-amber-200/80",
    };
  }
  if (aqi <= 150) {
    return {
      level: "sensitive",
      label: { en: "Sensitive Groups", hi: "संवेदनशील के लिए असुरक्षित", pa: "ਸੰਵੇਦਨਸ਼ੀਲ ਲਈ ਸਾਵਧਾਨੀ" },
      meaning: {
        en: "Fine winter particles are building up. Children, older adults, and people with asthma should shorten vigorous outdoor time.",
        hi: "हवा में सूक्ष्म कण बढ़ रहे हैं। बच्चे, बुजुर्ग और अस्थमा वाले लोग बाहर तेज़ दौड़-भाग कम रखें।",
        pa: "ਹਵਾ ਵਿੱਚ ਬਾਰੀਕ ਕਣ ਵੱਧ ਰਹੇ ਹਨ। ਬੱਚੇ, ਬਜ਼ੁਰਗ ਅਤੇ ਸਾਹ ਦੀ ਤਕਲੀਫ਼ ਵਾਲੇ ਲੋਕ ਬਾਹਰ ਭਾਰੀ ਕਸਰਤ ਘੱਟ ਰੱਖਣ।",
      },
      nextStep: {
        en: "Keep outdoor errands brief, move workouts indoors, and run kitchen exhaust while cooking.",
        hi: "बाहर के काम संक्षिप्त रखें, व्यायाम घर के अंदर करें और खाना बनाते समय एग्जॉस्ट चलाएं।",
        pa: "ਬਾਹਰ ਦੇ ਕੰਮ ਛੋਟੇ ਰੱਖੋ, ਕਸਰਤ ਘਰ ਦੇ ਅੰਦਰ ਕਰੋ ਅਤੇ ਖਾਣਾ ਬਣਾਉਂਦੇ ਸਮੇਂ ਐਗਜ਼ੌਸਟ ਚਲਾਓ।",
      },
      textClass: "text-orange-700",
      barColor: "#c2410c",
      softBg: "bg-orange-50/90 border-orange-200/80",
    };
  }
  if (aqi <= 200) {
    return {
      level: "unhealthy",
      label: { en: "Unhealthy Smog", hi: "अस्वस्थ स्मॉग", pa: "ਅਸਿਹਤਮੰਦ ਸਮੌਗ" },
      meaning: {
        en: "Haze and fine PM2.5 particles affect everyone. Shifting play and exercise indoors makes a big difference today.",
        hi: "धुंध और PM2.5 हर किसी को प्रभावित कर सकते हैं। आज खेल और व्यायाम घर के अंदर रखना सबसे बेहतर है।",
        pa: "ਧੁੰਦ ਅਤੇ PM2.5 ਸਭ ਨੂੰ ਪ੍ਰਭਾਵਿਤ ਕਰ ਸਕਦੇ ਹਨ। ਅੱਜ ਖੇਡ ਅਤੇ ਕਸਰਤ ਘਰ ਦੇ ਅੰਦਰ ਰੱਖਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ।",
      },
      nextStep: {
        en: "Close windows, wear a fitted N95/KF94 mask for commutes, and focus purification on sleeping rooms.",
        hi: "खिड़कियां बंद रखें, बाहर जाते समय N95/KF94 मास्क पहनें और बेडरूम की हवा साफ रखें।",
        pa: "ਖਿੜਕੀਆਂ ਬੰਦ ਰੱਖੋ, ਬਾਹਰ ਜਾਂਦੇ ਸਮੇਂ N95/KF94 ਮਾਸਕ ਪਾਓ ਅਤੇ ਬੈੱਡਰੂਮ ਦੀ ਹਵਾ ਸਾਫ਼ ਰੱਖੋ।",
      },
      textClass: "text-red-700",
      barColor: "#b91c1c",
      softBg: "bg-red-50/90 border-red-200/80",
    };
  }
  if (aqi <= 300) {
    return {
      level: "very_unhealthy",
      label: { en: "Very Unhealthy", hi: "बहुत अस्वस्थ", pa: "ਬਹੁਤ ਅਸਿਹਤਮੰਦ" },
      meaning: {
        en: "Heavy winter smog lingers close to the ground. Keep daily life cozy indoors and combine essential trips.",
        hi: "घना सर्दी का स्मॉग जमीन के पास जमा है। रोज़मर्रा के काम शांत मन से घर के अंदर रखें और जरूरी बाहर के काम एक साथ निपटाएं।",
        pa: "ਸੰਘਣਾ ਸਰਦੀ ਦਾ ਸਮੌਗ ਹੇਠਾਂ ਜੰਮਿਆ ਹੋਇਆ ਹੈ। ਘਰ ਦੇ ਅੰਦਰ ਆਰਾਮ ਨਾਲ ਰਹੋ ਅਤੇ ਜ਼ਰੂਰੀ ਬਾਹਰ ਦੇ ਕੰਮ ਇਕੱਠੇ ਕਰੋ।",
      },
      nextStep: {
        en: "Seal window gaps, avoid incense/frying indoors, and run HEPA filtration continuously in the main bedroom.",
        hi: "खिड़की की दरारें ढकें, अगरबत्ती या तेज़ तड़के से बचें और मुख्य कमरे में HEPA प्यूरीफायर लगातार चलाएं।",
        pa: "ਖਿੜਕੀਆਂ ਦੀਆਂ ਝੀਥਾਂ ਬੰਦ ਕਰੋ, ਧੂਫ਼ ਜਾਂ ਤੇਜ਼ ਤੜਕੇ ਤੋਂ ਬਚੋ ਅਤੇ ਮੁੱਖ ਕਮਰੇ ਵਿੱਚ HEPA ਪਿਊਰੀਫਾਇਰ ਚਲਾਓ।",
      },
      textClass: "text-rose-800",
      barColor: "#9f1239",
      softBg: "bg-rose-50/90 border-rose-200/80",
    };
  }
  return {
    level: "hazardous",
    label: { en: "Severe Smog", hi: "गंभीर स्मॉग", pa: "ਗੰਭੀਰ ਸਮੌਗ" },
    meaning: {
      en: "Severe urban smog episode. Prioritize calm indoor protection, postpone non-essential travel, and check local health advisories.",
      hi: "गंभीर स्मॉग की स्थिति है। शांत रहकर घर के अंदर सुरक्षा प्राथमिकता दें, गैर-जरूरी बाहर जाना टालें और स्थानीय स्वास्थ्य सलाह देखें।",
      pa: "ਗੰਭੀਰ ਸਮੌਗ ਦੀ ਸਥਿਤੀ ਹੈ। ਸ਼ਾਂਤੀ ਨਾਲ ਘਰ ਦੇ ਅੰਦਰ ਸੁਰੱਖਿਆ ਨੂੰ ਤਰਜੀਹ ਦਿਓ, ਗੈਰ-ਜ਼ਰੂਰੀ ਸਫ਼ਰ ਟਾਲੋ ਅਤੇ ਸਥਾਨਕ ਸਿਹਤ ਹਦਾਇਤਾਂ ਵੇਖੋ।",
    },
    nextStep: {
      en: "Create one clean-air sanctuary room for the family, use N95 masks if stepping out, and follow school/public-health updates.",
      hi: "परिवार के लिए एक साफ हवा वाला मुख्य कमरा तैयार करें, बाहर निकलने पर N95 मास्क पहनें और स्कूल/स्थानीय सलाह देखें।",
      pa: "ਪਰਿਵਾਰ ਲਈ ਇੱਕ ਸਾਫ਼ ਹਵਾ ਵਾਲਾ ਮੁੱਖ ਕਮਰਾ ਬਣਾਓ, ਬਾਹਰ ਜਾਣ ਤੇ N95 ਮਾਸਕ ਪਾਓ ਅਤੇ ਸਕੂਲ/ਸਥਾਨਕ ਸਲਾਹ ਵੇਖੋ।",
    },
    textClass: "text-rose-900",
    barColor: "#7f1d1d",
    softBg: "bg-rose-100/80 border-rose-300/80",
  };
}

export function formatHourLabel(isoTime: string): string {
  if (!isoTime) return "--:--";
  const match = isoTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoTime;
  const h = Number(match[1]);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatForecastDateTime(isoTime: string, language: LanguageCode): string {
  const date = new Date(`${isoTime.slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return formatHourLabel(isoTime);
  const day = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
  return `${day} · ${formatHourLabel(isoTime)}`;
}

export function formatTimeRange(isoTime: string, hoursSpan = 2): string {
  if (!isoTime) return "--";
  const match = isoTime.match(/T(\d{2})/);
  if (!match) return isoTime;
  const start = Number(match[1]);
  const end = (start + hoursSpan) % 24;
  const fmt = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? " PM" : " AM"}`;
  return `${fmt(start)} – ${fmt(end)}`;
}

export function calculateRecommendedCadr(roomSizeSqFt: number, severeSmog = true): {
  cadrM3h: number;
  cadrCfm: number;
  ach: number;
} {
  const areaM2 = roomSizeSqFt * 0.0929;
  const ceilingM = 2.75;
  const volumeM3 = areaM2 * ceilingM;
  const ach = severeSmog ? 4.8 : 3.5;
  const cadrM3h = Math.round(volumeM3 * ach);
  const cadrCfm = Math.round(cadrM3h / 1.699);
  return { cadrM3h, cadrCfm, ach };
}

export function getLowerExposureHour(data: Pick<AirQualityData, "forecast"> | null) {
  return data?.forecast.hourly.find(
    (hour) => hour.time === data.forecast.bestWindowHour && hour.aqi <= 100
  );
}

export function getWindowRecommendation(data: AirQualityData | null) {
  const aqi = data?.current.aqi;
  const status = aqi === undefined ? "unknown" : aqi <= 50 ? "open" : aqi <= 100 ? "brief" : "closed";
  const ventilationHour = getLowerExposureHour(data);
  return { status, ventilationHour: ventilationHour && ventilationHour.aqi <= 50 ? ventilationHour : undefined };
}

export function getRoutineSnapshot(
  data: AirQualityData | null,
  profile: FamilyProfile,
  language: LanguageCode
): { morning: string; afternoon: string; evening: string } {
  const forecast = getLowerExposureHour(data);
  const time = forecast && formatForecastDateTime(forecast.time, language);
  const sensitiveHousehold = profile.children > 0 || profile.seniors > 0 || Boolean(profile.sensitivities.trim());
  const aqi = data?.current.aqi;
  const unavailable = {
    en: "Check local air quality advisories before planning time outdoors.",
    hi: "बाहर जाने की योजना बनाने से पहले स्थानीय वायु गुणवत्ता सलाह देखें।",
    pa: "ਬਾਹਰ ਜਾਣ ਦੀ ਯੋਜਨਾ ਬਣਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਹਵਾ ਗੁਣਵੱਤਾ ਹਦਾਇਤਾਂ ਵੇਖੋ।",
  };
  const outdoorPlan = {
    en: "Consider moving exercise indoors and keeping essential trips brief.",
    hi: "व्यायाम घर के अंदर करें और बाहर के ज़रूरी काम कम समय में निपटाएं।",
    pa: "ਕਸਰਤ ਘਰ ਅੰਦਰ ਕਰਨ ਅਤੇ ਜ਼ਰੂਰੀ ਬਾਹਰੀ ਕੰਮ ਛੇਤੀ ਨਿਪਟਾਉਣ ਬਾਰੇ ਸੋਚੋ।",
  };
  const commute = {
    en: "For essential trips, choose quieter streets away from heavy traffic.",
    hi: "ज़रूरी कामों के लिए भारी ट्रैफ़िक से दूर शांत रास्ते चुनें।",
    pa: "ਜ਼ਰੂਰੀ ਸਫ਼ਰਾਂ ਲਈ ਭਾਰੀ ਟ੍ਰੈਫਿਕ ਤੋਂ ਦੂਰ ਸ਼ਾਂਤ ਰਸਤੇ ਚੁਣੋ।",
  };
  const forecastNote = {
    en: `Around ${time}, the forecast shows lower pollution (U.S. AQI ${forecast?.aqi}). Check conditions again before heading out.`,
    hi: `${time} के आसपास कम प्रदूषण का अनुमान है (अमेरिकी AQI ${forecast?.aqi})। बाहर निकलने से पहले स्थिति फिर देखें।`,
    pa: `${time} ਦੇ ਨੇੜੇ ਘੱਟ ਪ੍ਰਦੂਸ਼ਣ ਦਾ ਅਨੁਮਾਨ ਹੈ (ਅਮਰੀਕੀ AQI ${forecast?.aqi})। ਬਾਹਰ ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਹਾਲਾਤ ਮੁੜ ਵੇਖੋ।`,
  };
  const evening = {
    en: "Use the kitchen exhaust while cooking and check local conditions before opening windows.",
    hi: "खाना बनाते समय एग्ज़ॉस्ट चलाएं और खिड़की खोलने से पहले स्थानीय स्थिति देखें।",
    pa: "ਖਾਣਾ ਬਣਾਉਂਦੇ ਵੇਲੇ ਐਗਜ਼ੌਸਟ ਚਲਾਓ ਅਤੇ ਖਿੜਕੀਆਂ ਖੋਲ੍ਹਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਹਾਲਾਤ ਵੇਖੋ।",
  };
  const householdLimit = sensitiveHousehold ? 50 : 100;

  return {
    morning: aqi === undefined ? unavailable[language] : aqi > householdLimit ? outdoorPlan[language] : commute[language],
    afternoon: forecast && forecast.aqi <= householdLimit ? forecastNote[language] : unavailable[language],
    evening: evening[language],
  };
}

let activeAudioEl: HTMLAudioElement | null = null;

export function stopSpokenAudio(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.src = "";
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakWithGeminiOrFallback(
  text: string,
  language: LanguageCode,
  style: string,
  onEnd?: () => void
): Promise<void> {
  stopSpokenAudio();
  try {
    const res = await fetch("/api/ai/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language, style }),
    });
    if (!res.ok) throw new Error("TTS endpoint unavailable");
    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) throw new Error("Empty audio");

    const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
    activeAudioEl = audio;
    audio.onended = () => {
      activeAudioEl = null;
      onEnd?.();
    };
    audio.onerror = () => {
      activeAudioEl = null;
      onEnd?.();
    };
    await audio.play();
  } catch {
    // Graceful browser Web Speech fallback
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = language === "hi" ? "hi-IN" : language === "pa" ? "pa-IN" : "en-US";
      utter.rate = 0.96;
      utter.onend = () => onEnd?.();
      utter.onerror = () => onEnd?.();
      window.speechSynthesis.speak(utter);
    } else {
      onEnd?.();
    }
  }
}
