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

export function getWindowRecommendation(data: AirQualityData | null): {
  status: "open" | "brief" | "closed";
  nextBestWindow: string;
  nextBestAqi: number;
} {
  if (!data) {
    return { status: "closed", nextBestWindow: "2 PM – 4 PM", nextBestAqi: 120 };
  }
  const aqi = data.current.aqi;
  const status = aqi <= 75 ? "open" : aqi <= 125 ? "brief" : "closed";
  return {
    status,
    nextBestWindow: formatTimeRange(data.forecast.bestWindowHour, 2),
    nextBestAqi: data.forecast.bestWindowAqi,
  };
}

export function getRoutineSnapshot(
  data: AirQualityData | null,
  profile: FamilyProfile,
  language: LanguageCode
): { morning: string; afternoon: string; evening: string } {
  const aqi = data?.current.aqi ?? 140;
  const bestWindow = data ? formatTimeRange(data.forecast.bestWindowHour, 2) : "1 PM – 3 PM";
  const hasKids = profile.children > 0;
  const hasSeniors = profile.seniors > 0;

  if (language === "hi") {
    return {
      morning:
        aqi > 150
          ? `सुबह की धुंध सबसे घनी है (AQI ${aqi})। खिड़कियां बंद रखें, ${hasKids ? `स्कूल (${profile.schoolDropoffTime}) के लिए N95 मास्क साथ रखें` : "सुबह की सैर घर के अंदर स्ट्रेचिंग से बदलें"}।`
          : `हवा अपेक्षाकृत संतुलित है। ${hasKids ? "स्कूल के लिए शांत गलियों वाला रास्ता चुनें" : "छोटी सुबह की सैर शांत पार्क में कर सकते हैं"}।`,
      afternoon: `सबसे बेहतर समय ${bestWindow} के आसपास दिख रहा है। यदि AQI 120 से नीचे आए तो 10 मिनट क्रॉस-वेंटिलेशन करें और बाहर के काम इसी समय निपटाएं।`,
      evening:
        aqi > 130
          ? `शाम ढलते ही ठंडी हवा में स्मॉग बढ़ता है। सूर्यास्त से पहले खिड़कियां बंद करें, खाना बनाते समय चिमनी चलाएं${hasSeniors ? " और बुजुर्गों के कमरे में साफ हवा सुनिश्चित करें" : ""}।`
          : `शाम को रसोई में एग्जॉस्ट चलाएं और सोने से पहले बेडरूम में हल्की साफ हवा बनाए रखें।`,
    };
  }

  if (language === "pa") {
    return {
      morning:
        aqi > 150
          ? `ਸਵੇਰ ਦਾ ਸਮੌਗ ਸਭ ਤੋਂ ਵੱਧ ਹੈ (AQI ${aqi})। ਖਿੜਕੀਆਂ ਬੰਦ ਰੱਖੋ, ${hasKids ? `ਸਕੂਲ (${profile.schoolDropoffTime}) ਲਈ N95 ਮਾਸਕ ਤਿਆਰ ਰੱਖੋ` : "ਸਵੇਰ ਦੀ ਸੈਰ ਘਰ ਅੰਦਰ ਹਲਕੀ ਕਸਰਤ ਨਾਲ ਬਦਲੋ"}।`
          : `ਸਵੇਰ ਦੀ ਹਵਾ ਠੀਕ ਹੈ। ${hasKids ? "ਸਕੂਲ ਲਈ ਘੱਟ ਟ੍ਰੈਫਿਕ ਵਾਲਾ ਰਸਤਾ ਚੁਣੋ" : "ਸ਼ਾਂਤ ਪਾਰਕ ਵਿੱਚ ਛੋਟੀ ਸੈਰ ਕਰ ਸਕਦੇ ਹੋ"}।`,
      afternoon: `ਸਭ ਤੋਂ ਸਾਫ਼ ਸਮਾਂ ${bestWindow} ਦੇ ਨੇੜੇ ਹੈ। ਜ਼ਰੂਰੀ ਬਾਹਰ ਦੇ ਕੰਮ ਇਸੇ ਵੇਲੇ ਕਰੋ ਅਤੇ ਹਵਾ ਠੀਕ ਹੋਣ ਤੇ 10 ਮਿੰਟ ਖਿੜਕੀਆਂ ਖੋਲ੍ਹੋ।`,
      evening:
        aqi > 130
          ? `ਸ਼ਾਮ ਵੇਲੇ ਠੰਢ ਨਾਲ ਸਮੌਗ ਵੱਧਦਾ ਹੈ। ਸੂਰਜ ਡੁੱਬਣ ਤੋਂ ਪਹਿਲਾਂ ਖਿੜਕੀਆਂ ਬੰਦ ਕਰੋ, ਤੜਕੇ ਵੇਲੇ ਚਿਮਨੀ ਚਲਾਓ${hasSeniors ? " ਅਤੇ ਬਜ਼ੁਰਗਾਂ ਦੇ ਕਮਰੇ ਦੀ ਹਵਾ ਸਾਫ਼ ਰੱਖੋ" : ""}।`
          : `ਸ਼ਾਮ ਨੂੰ ਰਸੋਈ ਦਾ ਐਗਜ਼ੌਸਟ ਚਲਾਓ ਅਤੇ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ ਬੈੱਡਰੂਮ ਦੀ ਹਵਾ ਆਰਾਮਦਾਇਕ ਰੱਖੋ।`,
    };
  }

  return {
    morning:
      aqi > 150
        ? `Morning inversion traps smog near street level (AQI ${aqi}). Keep windows sealed, swap outdoor cardio indoors, and ${hasKids ? `pack fitted masks for the ${profile.schoolDropoffTime} school run` : "keep your morning commute brief"}.`
        : `Morning air is manageable. ${hasKids ? `Take quieter tree-lined lanes for the ${profile.schoolDropoffTime} school drop-off` : "Enjoy a calm neighborhood walk away from busy intersections"}.`,
    afternoon: `Forecast points to your cleanest outdoor window around ${bestWindow}. Combine errands into one low-emission trip and air out rooms briefly if outdoor AQI dips below 120.`,
    evening:
      aqi > 130
        ? `Evening cooling pulls smog back down. Close windows before dusk, turn on kitchen exhaust 5 minutes before cooking, and ${hasSeniors ? "keep elders' and children's bedrooms closed with clean airflow" : "set bedroom air care ready before bedtime"}.`
        : `Run kitchen exhaust while preparing dinner and keep sleeping areas calm, dust-free, and comfortable for tonight.`,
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
