import type { CityLocation, ExperienceStyleId, LanguageCode, PersonaId, PlanType } from "../types";

export const PRESET_CITIES: CityLocation[] = [
  { id: "delhi", name: "New Delhi", region: "Delhi", country: "India", lat: 28.6139, lon: 77.209 },
  { id: "chandigarh", name: "Chandigarh", region: "Chandigarh", country: "India", lat: 30.7333, lon: 76.7794 },
  { id: "amritsar", name: "Amritsar", region: "Punjab", country: "India", lat: 31.634, lon: 74.8723 },
  { id: "gurugram", name: "Gurugram", region: "Haryana", country: "India", lat: 28.4595, lon: 77.0266 },
  { id: "lahore", name: "Lahore", region: "Punjab", country: "Pakistan", lat: 31.5204, lon: 74.3587 },
  { id: "mumbai", name: "Mumbai", region: "Maharashtra", country: "India", lat: 19.076, lon: 72.8777 },
  { id: "beijing", name: "Beijing", region: "Beijing", country: "China", lat: 39.9042, lon: 116.4074 },
  { id: "london", name: "London", region: "England", country: "United Kingdom", lat: 51.5072, lon: -0.1276 },
  { id: "sf", name: "San Francisco", region: "California", country: "United States", lat: 37.7749, lon: -122.4194 },
];

export interface TranslationPack {
  brand: string;
  tagline: string;
  nav: {
    overview: string;
    routines: string;
    indoor: string;
    scan: string;
    coach: string;
    askVoice: string;
  };
  utility: {
    loading: string;
    searchCity: string;
    useMyLocation: string;
    personalize: string;
    updatedAt: string;
    liveDataLabel: string;
    forecastLabel: string;
    aiGuidanceLabel: string;
  };
  overview: {
    heroQuestion: string;
    safestWindow: string;
    noLowerExposureHour: string;
    peakSmog: string;
    windDispersion: string;
    inversionHigh: string;
    inversionModerate: string;
    inversionLow: string;
    trendTitle: string;
    trendSubtitle: string;
    todayRoutineTitle: string;
    morning: string;
    afternoon: string;
    evening: string;
    checklistTitle: string;
    addTaskPlaceholder: string;
    addTaskBtn: string;
    completedCount: string;
    openRoutines: string;
    openIndoor: string;
    openScan: string;
    publicHealthNote: string;
    alertHighTitle: string;
    alertImprovingTitle: string;
    tabToday: string;
    tabHistory: string;
    historyLabel: string;
    historyTitle: string;
    historySubtitle: string;
    sevenDayAvg: string;
    cleanestDay: string;
    highestSmogDay: string;
    weeklyTrend: string;
    trendImproving: string;
    trendWorsening: string;
    trendSteady: string;
    avgAqiSeries: string;
    peakAqiSeries: string;
    dailyBreakdownTitle: string;
    colDate: string;
    colAvgAqi: string;
    colPeakAqi: string;
    colAvgPm25: string;
    colStatus: string;
    historyEmpty: string;
  };
  routines: {
    title: string;
    subtitle: string;
    generateBtn: string;
    generating: string;
    addAllTasks: string;
    addedToChecklist: string;
    lowEmissionTitle: string;
    exerciseSwapTitle: string;
    planTypes: Record<PlanType, { label: string; shortDesc: string }>;
  };
  indoor: {
    title: string;
    subtitle: string;
    windowAdvisorTitle: string;
    ventilationGuidance: string;
    ventilationUnknown: string;
    openWindows: string;
    keepClosed: string;
    briefVentilation: string;
    calculatorTitle: string;
    roomSizeLabel: string;
    recommendedCadr: string;
    purifierPlacementTitle: string;
    filterTrackerTitle: string;
    addFilterReminder: string;
    sourceControlTitle: string;
    evidenceTitle: string;
    provenHeading: string;
    optionalHeading: string;
  };
  scan: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadHint: string;
    roomTypeLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    analyzeBtn: string;
    analyzing: string;
    observationsTitle: string;
    placementTitle: string;
    improvementsTitle: string;
    scopeTitle: string;
    canDetect: string;
    cannotDetect: string;
    addTipToChecklist: string;
  };
  coach: {
    title: string;
    subtitle: string;
    inputPlaceholder: string;
    sendBtn: string;
    thinking: string;
    readAloud: string;
    stopAudio: string;
    addTask: string;
    added: string;
    provenTag: string;
    lifestyleTag: string;
    starterQuestions: string[];
  };
  voice: {
    title: string;
    subtitle: string;
    tapToSpeak: string;
    listening: string;
    processing: string;
    speaking: string;
    stopSpeaking: string;
    autoReadLabel: string;
    quickPrompts: string[];
    taskAddedNotice: string;
    typeInsteadPlaceholder: string;
  };
  personalize: {
    title: string;
    subtitle: string;
    personaLabel: string;
    styleLabel: string;
    languageLabel: string;
    familyLabel: string;
    homeLabel: string;
    budgetLabel: string;
    saveClose: string;
    personas: Record<PersonaId, { title: string; desc: string }>;
    styles: Record<ExperienceStyleId, { title: string; desc: string }>;
  };
  defaultChecklist: Array<{ title: string; category: "indoor" | "outdoor" | "maintenance" | "commute" }>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    brand: "VayuCare",
    tagline: "How can I help my family breathe cleaner air today?",
    nav: {
      overview: "Overview",
      routines: "Routines",
      indoor: "Indoor Air",
      scan: "Room Scan",
      coach: "AI Coach",
      askVoice: "Ask Voice",
    },
    utility: {
      loading: "Loading…",
      searchCity: "Search city or neighborhood...",
      useMyLocation: "Use my location",
      personalize: "Family & Style",
      updatedAt: "Estimate time",
      liveDataLabel: "Modeled estimate · U.S. AQI",
      forecastLabel: "24h forecast",
      aiGuidanceLabel: "AI-tailored guidance",
    },
    overview: {
      heroQuestion: "How can we breathe cleaner air today?",
      safestWindow: "Lower-pollution forecast hour",
      noLowerExposureHour: "No suitable forecast hour",
      peakSmog: "Peak smog expected",
      windDispersion: "Wind dispersion",
      inversionHigh: "Calm winter air — smog traps near ground",
      inversionModerate: "Light breeze — slow dispersion",
      inversionLow: "Active wind — helping clear haze",
      trendTitle: "24-hour air quality forecast",
      trendSubtitle: "Compare the modeled U.S. AQI by hour and check local advisories before going outdoors.",
      todayRoutineTitle: "Today's calm family rhythm",
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
      checklistTitle: "Family protection checklist",
      addTaskPlaceholder: "Add a task (e.g., wipe bedroom window sill)...",
      addTaskBtn: "Add",
      completedCount: "completed",
      openRoutines: "Generate full AI plan",
      openIndoor: "Indoor air hacks",
      openScan: "Scan a room",
      publicHealthNote:
        "Air quality estimates use the U.S. AQI scale and modeled outdoor data from Open-Meteo. Follow local public-health advisories during severe smog.",
      alertHighTitle: "Elevated smog right now — keep things calm and indoor-focused",
      alertImprovingTitle: "Cleaner air window approaching in the next few hours",
      tabToday: "Today",
      tabHistory: "History",
      historyLabel: "Past 7 days estimated",
      historyTitle: "7-day AQI & seasonal smog trend",
      historySubtitle:
        "Track how daily average and peak pollution move across the week to spot winter smog cycles and plan cleaner outdoor days.",
      sevenDayAvg: "7-day average AQI",
      cleanestDay: "Cleanest day",
      highestSmogDay: "Highest smog day",
      weeklyTrend: "Weekly pattern",
      trendImproving: "Improving compared to earlier this week",
      trendWorsening: "Building up over the last few days",
      trendSteady: "Steady seasonal pattern this week",
      avgAqiSeries: "Daily Avg AQI",
      peakAqiSeries: "Daily Peak AQI",
      dailyBreakdownTitle: "Daily 7-day breakdown",
      colDate: "Day",
      colAvgAqi: "Avg AQI",
      colPeakAqi: "Peak AQI",
      colAvgPm25: "Avg PM2.5",
      colStatus: "Air Status",
      historyEmpty: "7-day historical AQI readings are not yet available for this location.",
    },
    routines: {
      title: "Personalized low-emission routines & plans",
      subtitle: "Realistic daily rhythms, lower-exposure commutes, and winter smog plans built around your family and budget.",
      generateBtn: "Generate AI Plan",
      generating: "Tailoring your family plan...",
      addAllTasks: "Add tasks to checklist",
      addedToChecklist: "Added to checklist",
      lowEmissionTitle: "Lower-emission commute & route habits",
      exerciseSwapTitle: "Comfortable indoor exercise swaps",
      planTypes: {
        daily_routine: { label: "Daily Routine", shortDesc: "Morning, afternoon & evening low-exposure flow" },
        weekly_wellness: { label: "Weekly Wellness", shortDesc: "7-day sustainable winter smog habits" },
        commute_plan: { label: "School & Work Commute", shortDesc: "Lower-exposure routes, carpool & timing" },
        indoor_checklist: { label: "Indoor Air Checklist", shortDesc: "Ventilation, cooking & purifier hygiene" },
        budget_upgrade: { label: "Budget Upgrade Plan", shortDesc: "Free hacks first, then affordable gear" },
        winter_preparedness: { label: "Winter Smog Prep", shortDesc: "Severe-AQI readiness kit & calm playbook" },
      },
    },
    indoor: {
      title: "Indoor air quality assistant",
      subtitle: "Practical, evidence-backed room care for every home and budget — clearly separating proven measures from optional lifestyle tips.",
      windowAdvisorTitle: "Smart window & ventilation advisor",
      ventilationGuidance: "Check local conditions before opening windows. Use kitchen exhaust while cooking and follow local advice when outdoor pollution is high.",
      ventilationUnknown: "Outdoor air quality unavailable",
      openWindows: "Good window to ventilate",
      keepClosed: "Keep windows closed for now",
      briefVentilation: "Brief 10-minute cross-ventilation only",
      calculatorTitle: "Room size & budget purifier guide",
      roomSizeLabel: "Room area (sq ft)",
      recommendedCadr: "Recommended CADR for smog days",
      purifierPlacementTitle: "Purifier placement & airflow basics",
      filterTrackerTitle: "Filter maintenance & low-cost care",
      addFilterReminder: "Add filter check reminder",
      sourceControlTitle: "Reduce hidden indoor pollution sources",
      evidenceTitle: "Evidence transparency: what actually works in winter smog",
      provenHeading: "Scientifically proven measures",
      optionalHeading: "Optional lifestyle suggestions (not smog filters)",
    },
    scan: {
      title: "Photo & video room air scan",
      subtitle: "Upload a photo or short walkthrough video of a bedroom, kitchen, or window area for practical layout, ventilation, and purifier placement tips.",
      uploadTitle: "Upload room photo or short video",
      uploadHint: "JPG, PNG, WebP, MP4, or WebM (up to 20 MB)",
      roomTypeLabel: "Room type",
      noteLabel: "Anything specific you'd like checked? (Optional)",
      notePlaceholder: "e.g., Where should we place a small HEPA purifier near our toddler's crib?",
      analyzeBtn: "Analyze Room Setup",
      analyzing: "Reviewing room layout and ventilation...",
      observationsTitle: "What is visible in your room",
      placementTitle: "Suggested air purifier placement",
      improvementsTitle: "Practical room improvements",
      scopeTitle: "Honest scope of visual analysis",
      canDetect: "What visual analysis can identify",
      cannotDetect: "What photos & videos cannot measure",
      addTipToChecklist: "Add suggestion to checklist",
    },
    coach: {
      title: "AI family air-quality coach",
      subtitle: "Ask anything in plain language. Responses adapt to today's outdoor AQI estimate, your family members, home setup, and budget.",
      inputPlaceholder: "Ask your family air-quality coach...",
      sendBtn: "Ask",
      thinking: "Thinking through today's conditions...",
      readAloud: "Listen",
      stopAudio: "Stop audio",
      addTask: "Add to checklist",
      added: "Added",
      provenTag: "Proven measure",
      lifestyleTag: "Lifestyle tip",
      starterQuestions: [
        "Is it safe for my family to go outside today?",
        "When should I take my child to school?",
        "What can I do to improve the air in my bedroom?",
        "How can I reduce indoor pollution without buying an expensive purifier?",
        "What should we change in our routine during severe smog?",
        "What is the most important thing I should do right now?",
      ],
    },
    voice: {
      title: "Hands-free voice companion",
      subtitle: "Speak naturally in English, Hindi, or Punjabi. Ask about today's smog, share your schedule, or add a filter reminder.",
      tapToSpeak: "Hold or tap to speak",
      listening: "Listening... tap again to send",
      processing: "Understanding your request...",
      speaking: "Speaking response...",
      stopSpeaking: "Stop audio",
      autoReadLabel: "Read answers aloud automatically",
      quickPrompts: [
        "What should my family do today?",
        "Give me a quick summary of current pollution.",
        "What's left to do to improve our indoor air?",
        "Add replace the bedroom air purifier filter to our checklist.",
      ],
      taskAddedNotice: "Added to your family checklist",
      typeInsteadPlaceholder: "Or type a voice command...",
    },
    personalize: {
      title: "Personalize VayuCare",
      subtitle: "Adapt the interface style, language, and AI advice to fit your household.",
      personaLabel: "Who are you planning for?",
      styleLabel: "Experience style",
      languageLabel: "Preferred language",
      familyLabel: "Family composition & sensitivities",
      homeLabel: "Home setup & daily commute",
      budgetLabel: "Air-care budget",
      saveClose: "Save preferences",
      personas: {
        parent: { title: "Parent or Caregiver", desc: "School drop-offs, kid-safe play & bedroom sleep air" },
        professional: { title: "Busy Professional", desc: "Fast 30-second briefing, commute windows & efficiency" },
        organizer: { title: "Family Health Organizer", desc: "Coordinated care for children, adults & elders" },
        budget: { title: "Budget-Conscious Home", desc: "Zero-cost & affordable high-impact indoor hacks first" },
        first_timer: { title: "First-Time AQI Learner", desc: "Plain-language explanations without scary jargon" },
      },
      styles: {
        calm: { title: "Calm & Reassuring", desc: "Airy sage neutrals & gentle editorial serif" },
        data: { title: "Data-Driven & Informative", desc: "Crisp metrics, structured pollutants & high clarity" },
        minimal: { title: "Minimal & Practical", desc: "Distraction-free monochrome focus on essentials" },
        playful: { title: "Family-Friendly & Playful", desc: "Fresh sky tones & encouraging family guidance" },
        wellness: { title: "Premium & Wellness", desc: "Botanical forest accents & serene sanctuary pacing" },
      },
    },
    defaultChecklist: [
      { title: "Run kitchen exhaust chimney 5 minutes before cooking or tadka", category: "indoor" },
      { title: "Keep well-fitted N95/KF94 masks ready by the front door", category: "commute" },
      { title: "Wet-mop bedroom floor instead of dry sweeping", category: "indoor" },
      { title: "Vacuum air purifier outer pre-filter mesh", category: "maintenance" },
    ],
  },
  hi: {
    brand: "VayuCare",
    tagline: "आज मैं अपने परिवार को साफ हवा में सांस लेने में कैसे मदद करूं?",
    nav: {
      overview: "सारांश",
      routines: "दिनचर्या",
      indoor: "घर की हवा",
      scan: "कमरा जांचें",
      coach: "एआई कोच",
      askVoice: "आवाज़ से पूछें",
    },
    utility: {
      loading: "लोड हो रहा है…",
      searchCity: "शहर या इलाका खोजें...",
      useMyLocation: "मेरा स्थान",
      personalize: "परिवार और शैली",
      updatedAt: "अनुमान का समय",
      liveDataLabel: "मॉडल का अनुमान · अमेरिकी AQI",
      forecastLabel: "24 घंटे का पूर्वानुमान",
      aiGuidanceLabel: "एआई सुझाव",
    },
    overview: {
      heroQuestion: "आज परिवार के लिए साफ हवा कैसे सुनिश्चित करें?",
      safestWindow: "कम प्रदूषण का अनुमानित समय",
      noLowerExposureHour: "कोई उपयुक्त समय उपलब्ध नहीं",
      peakSmog: "अधिकतम स्मॉग का समय",
      windDispersion: "हवा का बहाव",
      inversionHigh: "शांत ठंडी हवा — धुंध जमीन के पास रुक रही है",
      inversionModerate: "हल्की हवा — धीरे-धीरे छंटाव",
      inversionLow: "तेज हवा — प्रदूषण कम करने में मददगार",
      trendTitle: "24 घंटे का वायु गुणवत्ता पूर्वानुमान",
      trendSubtitle: "हर घंटे के अनुमानित अमेरिकी AQI की तुलना करें और बाहर जाने से पहले स्थानीय सलाह देखें।",
      todayRoutineTitle: "आज की शांत पारिवारिक दिनचर्या",
      morning: "सुबह",
      afternoon: "दोपहर",
      evening: "शाम",
      checklistTitle: "परिवार सुरक्षा चेकलिस्ट",
      addTaskPlaceholder: "नया काम जोड़ें (जैसे: खिड़की की सील जांचें)...",
      addTaskBtn: "जोड़ें",
      completedCount: "पूर्ण",
      openRoutines: "पूरा एआई प्लान बनाएं",
      openIndoor: "घर की हवा सुधारें",
      openScan: "कमरे की फोटो जांचें",
      publicHealthNote:
        "बाहरी हवा के अनुमान Open-Meteo मॉडल और अमेरिकी AQI पैमाने पर आधारित हैं। गंभीर स्मॉग में स्थानीय स्वास्थ्य सलाह का पालन करें।",
      alertHighTitle: "अभी स्मॉग अधिक है — घर के अंदर आरामदायक दिनचर्या रखें",
      alertImprovingTitle: "अगले कुछ घंटों में हवा थोड़ी साफ होने की उम्मीद है",
      tabToday: "आज",
      tabHistory: "इतिहास (7 दिन)",
      historyLabel: "पिछले 7 दिनों के अनुमान",
      historyTitle: "7-दिन का AQI और मौसमी स्मॉग रुझान",
      historySubtitle:
        "सप्ताह भर के औसत और अधिकतम प्रदूषण को देखें ताकि सर्दियों के स्मॉग पैटर्न समझकर बाहर जाने के बेहतर दिन चुन सकें।",
      sevenDayAvg: "7-दिन का औसत AQI",
      cleanestDay: "सबसे साफ दिन",
      highestSmogDay: "सबसे अधिक स्मॉग वाला दिन",
      weeklyTrend: "साप्ताहिक रुझान",
      trendImproving: "सप्ताह की शुरुआत से सुधार हो रहा है",
      trendWorsening: "पिछले कुछ दिनों में स्मॉग बढ़ा है",
      trendSteady: "इस सप्ताह लगभग स्थिर मौसमी पैटर्न",
      avgAqiSeries: "दैनिक औसत AQI",
      peakAqiSeries: "दैनिक अधिकतम AQI",
      dailyBreakdownTitle: "पिछले 7 दिनों का दैनिक विवरण",
      colDate: "दिन",
      colAvgAqi: "औसत AQI",
      colPeakAqi: "अधिकतम AQI",
      colAvgPm25: "औसत PM2.5",
      colStatus: "वायु स्थिति",
      historyEmpty: "इस स्थान के लिए पिछले 7 दिनों का डेटा अभी उपलब्ध नहीं है।",
    },
    routines: {
      title: "व्यक्तिगत कम-प्रदूषण दिनचर्या और योजनाएं",
      subtitle: "आपके परिवार, समय-सारिणी और बजट के अनुसार व्यावहारिक दैनिक और साप्ताहिक योजनाएं।",
      generateBtn: "एआई प्लान बनाएं",
      generating: "आपके परिवार के लिए प्लान बन रहा है...",
      addAllTasks: "चेकलिस्ट में जोड़ें",
      addedToChecklist: "चेकलिस्ट में जोड़ा गया",
      lowEmissionTitle: "कम उत्सर्जन वाली यात्रा और स्कूल रूट",
      exerciseSwapTitle: "घर के अंदर आरामदायक व्यायाम विकल्प",
      planTypes: {
        daily_routine: { label: "दैनिक दिनचर्या", shortDesc: "सुबह, दोपहर और शाम का सुरक्षित रूटीन" },
        weekly_wellness: { label: "साप्ताहिक स्वास्थ्य", shortDesc: "सर्दियों के स्मॉग के लिए 7 दिन की आदतें" },
        commute_plan: { label: "स्कूल व ऑफिस यात्रा", shortDesc: "कम धुएं वाले रास्ते, कारपूल व समय" },
        indoor_checklist: { label: "घर की हवा चेकलिस्ट", shortDesc: "वेंटिलेशन, रसोई और प्यूरीफायर देखभाल" },
        budget_upgrade: { label: "बजट सुधार योजना", shortDesc: "पहले मुफ्त उपाय, फिर किफायती उपकरण" },
        winter_preparedness: { label: "सर्दी स्मॉग तैयारी", shortDesc: "गंभीर प्रदूषण के दिनों की शांत तैयारी" },
      },
    },
    indoor: {
      title: "इनडोर एयर क्वालिटी सहायक",
      subtitle: "हर घर और बजट के लिए वैज्ञानिक रूप से सिद्ध और व्यावहारिक उपाय।",
      windowAdvisorTitle: "स्मार्ट खिड़की और वेंटिलेशन सलाहकार",
      ventilationGuidance: "खिड़कियां खोलने से पहले स्थानीय स्थिति देखें। खाना बनाते समय एग्ज़ॉस्ट चलाएं और अधिक बाहरी प्रदूषण में स्थानीय सलाह मानें।",
      ventilationUnknown: "बाहरी वायु गुणवत्ता उपलब्ध नहीं",
      openWindows: "खिड़की खोलने का अच्छा समय",
      keepClosed: "अभी खिड़कियां बंद रखें",
      briefVentilation: "केवल 10 मिनट के लिए हल्का वेंटिलेशन",
      calculatorTitle: "कमरे के आकार और बजट के अनुसार प्यूरीफायर गाइड",
      roomSizeLabel: "कमरे का क्षेत्रफल (वर्ग फुट)",
      recommendedCadr: "स्मॉग के दिनों के लिए अनुशंसित CADR",
      purifierPlacementTitle: "प्यूरीफायर रखने की सही जगह",
      filterTrackerTitle: "फिल्टर रखरखाव और किफायती देखभाल",
      addFilterReminder: "फिल्टर जांच रिमाइंडर जोड़ें",
      sourceControlTitle: "घर के अंदर प्रदूषण के छिपे स्रोत कम करें",
      evidenceTitle: "वैज्ञानिक स्पष्टता: स्मॉग में वास्तव में क्या काम करता है",
      provenHeading: "वैज्ञानिक रूप से सिद्ध उपाय",
      optionalHeading: "वैकल्पिक जीवनशैली सुझाव (स्मॉग फिल्टर नहीं)",
    },
    scan: {
      title: "फोटो और वीडियो से कमरे की हवा जांचें",
      subtitle: "बेडरूम, रसोई या खिड़की की फोटो या छोटा वीडियो अपलोड करें और प्यूरीफायर की सही जगह व वेंटिलेशन सुझाव पाएं।",
      uploadTitle: "कमरे की फोटो या छोटा वीडियो अपलोड करें",
      uploadHint: "JPG, PNG, WebP, MP4 या WebM (20 MB तक)",
      roomTypeLabel: "कमरे का प्रकार",
      noteLabel: "कोई खास सवाल? (वैकल्पिक)",
      notePlaceholder: "जैसे: बच्चे के बेड के पास प्यूरीफायर कहाँ रखें?",
      analyzeBtn: "कमरे का विश्लेषण करें",
      analyzing: "कमरे की बनावट और हवा का प्रवाह देख रहे हैं...",
      observationsTitle: "फोटो/वीडियो में क्या दिख रहा है",
      placementTitle: "एयर प्यूरीफायर रखने की सही जगह",
      improvementsTitle: "व्यावहारिक सुधार के उपाय",
      scopeTitle: "विजुअल विश्लेषण की सीमाएं",
      canDetect: "फोटो/वीडियो से क्या पहचाना जा सकता है",
      cannotDetect: "फोटो/वीडियो क्या नहीं माप सकते",
      addTipToChecklist: "सुझाव चेकलिस्ट में जोड़ें",
    },
    coach: {
      title: "एआई पारिवारिक वायु-गुणवत्ता कोच",
      subtitle: "सरल भाषा में कुछ भी पूछें। जवाब आज के लाइव AQI, आपके परिवार और बजट के अनुसार मिलेंगे।",
      inputPlaceholder: "अपने परिवार के लिए सवाल पूछें...",
      sendBtn: "पूछें",
      thinking: "आज की स्थिति के अनुसार सुझाव तैयार हो रहे हैं...",
      readAloud: "सुनें",
      stopAudio: "रोकें",
      addTask: "चेकलिस्ट में जोड़ें",
      added: "जोड़ा गया",
      provenTag: "सिद्ध उपाय",
      lifestyleTag: "जीवनशैली सुझाव",
      starterQuestions: [
        "क्या आज मेरे परिवार के लिए बाहर जाना सुरक्षित है?",
        "मुझे अपने बच्चे को स्कूल कब लेकर जाना चाहिए?",
        "मैं अपने बेडरूम की हवा कैसे बेहतर कर सकता हूँ?",
        "महंगे एयर प्यूरीफायर के बिना घर का प्रदूषण कैसे कम करें?",
        "गंभीर स्मॉग के दौरान हमारी दिनचर्या में क्या बदलाव करें?",
        "इस समय सबसे जरूरी काम क्या है जो मुझे करना चाहिए?",
      ],
    },
    voice: {
      title: "हैंड्स-फ्री वॉइस साथी",
      subtitle: "हिंदी, पंजाबी या अंग्रेज़ी में बोलें। प्रदूषण का हाल पूछें, दिनचर्या बताएं या फिल्टर रिमाइंडर जोड़ें।",
      tapToSpeak: "बोलने के लिए टैप करें",
      listening: "सुन रहे हैं... भेजने के लिए फिर टैप करें",
      processing: "आपकी बात समझ रहे हैं...",
      speaking: "जवाब सुना रहे हैं...",
      stopSpeaking: "आवाज़ रोकें",
      autoReadLabel: "जवाब अपने आप पढ़कर सुनाएं",
      quickPrompts: [
        "आज मेरे परिवार को क्या करना चाहिए?",
        "अभी के प्रदूषण का संक्षिप्त सारांश बताओ।",
        "घर की हवा सुधारने के लिए क्या काम बाकी हैं?",
        "बेडरूम का एयर प्यूरीफायर फिल्टर बदलना चेकलिस्ट में जोड़ो।",
      ],
      taskAddedNotice: "परिवार की चेकलिस्ट में जोड़ा गया",
      typeInsteadPlaceholder: "या यहाँ लिखकर पूछें...",
    },
    personalize: {
      title: "VayuCare को अपने अनुसार ढालें",
      subtitle: "भाषा, शैली और पारिवारिक जानकारी चुनें ताकि हर सुझाव आपके काम का हो।",
      personaLabel: "आप किसके लिए योजना बना रहे हैं?",
      styleLabel: "अनुभव की शैली",
      languageLabel: "पसंदीदा भाषा",
      familyLabel: "परिवार के सदस्य और संवेदनशीलता",
      homeLabel: "घर की जानकारी और यात्रा",
      budgetLabel: "बजट प्राथमिकता",
      saveClose: "सेव करें",
      personas: {
        parent: { title: "माता-पिता / देखभालकर्ता", desc: "बच्चों का स्कूल, सुरक्षित खेल और बेडरूम की हवा" },
        professional: { title: "व्यस्त प्रोफेशनल", desc: "30 सेकंड का सारांश और ऑफिस यात्रा का सही समय" },
        organizer: { title: "परिवार स्वास्थ्य आयोजक", desc: "बच्चों, बड़ों और बुजुर्गों सबकी संतुलित देखभाल" },
        budget: { title: "किफायती परिवार", desc: "पहले मुफ्त और कम खर्च वाले असरदार घरेलू उपाय" },
        first_timer: { title: "पहली बार AQI समझ रहे हैं", desc: "बिना कठिन शब्दों के आसान, शांत मार्गदर्शन" },
      },
      styles: {
        calm: { title: "शांत और आश्वस्त", desc: "हल्के रंग और आरामदायक पठनीयता" },
        data: { title: "डेटा और विस्तृत", desc: "स्पष्ट आंकड़े और प्रदूषकों का पूरा विवरण" },
        minimal: { title: "सरल और व्यावहारिक", desc: "केवल जरूरी काम, बिना किसी उलझन के" },
        playful: { title: "परिवार-अनुकूल", desc: "उत्साहवर्धक और बच्चों के अनुकूल सुझाव" },
        wellness: { title: "प्रीमियम वेलनेस", desc: "सुकून भरी संपादकीय शैली और संतुलन" },
      },
    },
    defaultChecklist: [
      { title: "खाना पकाने या तड़का लगाने से 5 मिनट पहले चिमनी/एग्जॉस्ट चलाएं", category: "indoor" },
      { title: "दरवाजे के पास सही फिट होने वाले N95/KF94 मास्क रखें", category: "commute" },
      { title: "सूखी झाड़ू की जगह गीला पोंछा लगाएं", category: "indoor" },
      { title: "एयर प्यूरीफायर का बाहरी प्री-फिल्टर साफ करें", category: "maintenance" },
    ],
  },
  pa: {
    brand: "VayuCare",
    tagline: "ਅੱਜ ਮੈਂ ਆਪਣੇ ਪਰਿਵਾਰ ਨੂੰ ਸਾਫ਼ ਹਵਾ ਵਿੱਚ ਸਾਹ ਲੈਣ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?",
    nav: {
      overview: "ਸਾਰ",
      routines: "ਰੁਟੀਨ",
      indoor: "ਘਰ ਦੀ ਹਵਾ",
      scan: "ਕਮਰਾ ਜਾਂਚ",
      coach: "ਏਆਈ ਕੋਚ",
      askVoice: "ਬੋਲ ਕੇ ਪੁੱਛੋ",
    },
    utility: {
      loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
      searchCity: "ਸ਼ਹਿਰ ਜਾਂ ਇਲਾਕਾ ਲੱਭੋ...",
      useMyLocation: "ਮੇਰਾ ਟਿਕਾਣਾ",
      personalize: "ਪਰਿਵਾਰ ਅਤੇ ਸ਼ੈਲੀ",
      updatedAt: "ਅਨੁਮਾਨ ਦਾ ਸਮਾਂ",
      liveDataLabel: "ਮਾਡਲ ਦਾ ਅਨੁਮਾਨ · ਅਮਰੀਕੀ AQI",
      forecastLabel: "24 ਘੰਟੇ ਦਾ ਅਨੁਮਾਨ",
      aiGuidanceLabel: "ਏਆਈ ਸਲਾਹ",
    },
    overview: {
      heroQuestion: "ਅੱਜ ਪਰਿਵਾਰ ਲਈ ਸਾਫ਼ ਹਵਾ ਕਿਵੇਂ ਬਣਾਈ ਰੱਖੀਏ?",
      safestWindow: "ਘੱਟ ਪ੍ਰਦੂਸ਼ਣ ਦਾ ਅਨੁਮਾਨਿਤ ਸਮਾਂ",
      noLowerExposureHour: "ਕੋਈ ਢੁਕਵਾਂ ਸਮਾਂ ਉਪਲਬਧ ਨਹੀਂ",
      peakSmog: "ਵੱਧ ਧੁੰਦ/ਸਮੌਗ ਦਾ ਸਮਾਂ",
      windDispersion: "ਹਵਾ ਦੀ ਗਤੀ",
      inversionHigh: "ਸ਼ਾਂਤ ਠੰਢੀ ਹਵਾ — ਧੁੰਦ ਹੇਠਾਂ ਜੰਮ ਰਹੀ ਹੈ",
      inversionModerate: "ਹਲਕੀ ਹਵਾ — ਹੌਲੀ-ਹੌਲੀ ਸਾਫ਼ ਹੋ ਰਹੀ ਹੈ",
      inversionLow: "ਚੰਗੀ ਹਵਾ — ਪ੍ਰਦੂਸ਼ਣ ਘਟਾਉਣ ਵਿੱਚ ਮਦਦਗਾਰ",
      trendTitle: "24 ਘੰਟੇ ਦੀ ਹਵਾ ਗੁਣਵੱਤਾ ਦਾ ਅਨੁਮਾਨ",
      trendSubtitle: "ਹਰ ਘੰਟੇ ਦੇ ਅਨੁਮਾਨਿਤ ਅਮਰੀਕੀ AQI ਦੀ ਤੁਲਨਾ ਕਰੋ ਅਤੇ ਬਾਹਰ ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਹਦਾਇਤਾਂ ਵੇਖੋ।",
      todayRoutineTitle: "ਅੱਜ ਦੀ ਸ਼ਾਂਤ ਪਰਿਵਾਰਕ ਰੁਟੀਨ",
      morning: "ਸਵੇਰ",
      afternoon: "ਦੁਪਹਿਰ",
      evening: "ਸ਼ਾਮ",
      checklistTitle: "ਪਰਿਵਾਰ ਸੁਰੱਖਿਆ ਚੈੱਕਲਿਸਟ",
      addTaskPlaceholder: "ਨਵਾਂ ਕੰਮ ਜੋੜੋ (ਜਿਵੇਂ: ਖਿੜਕੀ ਬੰਦ ਕਰਨੀ)...",
      addTaskBtn: "ਜੋੜੋ",
      completedCount: "ਪੂਰੇ ਹੋਏ",
      openRoutines: "ਪੂਰਾ ਏਆਈ ਪਲਾਨ ਬਣਾਓ",
      openIndoor: "ਘਰ ਦੀ ਹਵਾ ਸੁਧਾਰੋ",
      openScan: "ਕਮਰੇ ਦੀ ਫੋਟੋ ਜਾਂਚੋ",
      publicHealthNote:
        "ਬਾਹਰੀ ਹਵਾ ਦੇ ਅਨੁਮਾਨ Open-Meteo ਮਾਡਲ ਅਤੇ ਅਮਰੀਕੀ AQI ਪੈਮਾਨੇ ਉੱਤੇ ਆਧਾਰਿਤ ਹਨ। ਗੰਭੀਰ ਸਮੌਗ ਵੇਲੇ ਸਥਾਨਕ ਸਿਹਤ ਹਦਾਇਤਾਂ ਦੀ ਪਾਲਣਾ ਕਰੋ।",
      alertHighTitle: "ਇਸ ਵੇਲੇ ਸਮੌਗ ਵੱਧ ਹੈ — ਘਰ ਦੇ ਅੰਦਰ ਆਰਾਮਦਾਇਕ ਰੁਟੀਨ ਰੱਖੋ",
      alertImprovingTitle: "ਅਗਲੇ ਕੁਝ ਘੰਟਿਆਂ ਵਿੱਚ ਹਵਾ ਥੋੜ੍ਹੀ ਸਾਫ਼ ਹੋਣ ਦੀ ਉਮੀਦ ਹੈ",
      tabToday: "ਅੱਜ",
      tabHistory: "ਇਤਿਹਾਸ (7 ਦਿਨ)",
      historyLabel: "ਪਿਛਲੇ 7 ਦਿਨਾਂ ਦੇ ਅਨੁਮਾਨ",
      historyTitle: "7-ਦਿਨ ਦਾ AQI ਅਤੇ ਮੌਸਮੀ ਸਮੌਗ ਰੁਝਾਨ",
      historySubtitle:
        "ਹਫ਼ਤੇ ਭਰ ਦੇ ਔਸਤ ਅਤੇ ਵੱਧ ਤੋਂ ਵੱਧ ਪ੍ਰਦੂਸ਼ਣ ਨੂੰ ਵੇਖੋ ਤਾਂ ਜੋ ਸਰਦੀਆਂ ਦੇ ਸਮੌਗ ਪੈਟਰਨ ਸਮਝ ਕੇ ਬਿਹਤਰ ਦਿਨ ਚੁਣ ਸਕੋ।",
      sevenDayAvg: "7-ਦਿਨ ਔਸਤ AQI",
      cleanestDay: "ਸਭ ਤੋਂ ਸਾਫ਼ ਦਿਨ",
      highestSmogDay: "ਸਭ ਤੋਂ ਵੱਧ ਸਮੌਗ ਵਾਲਾ ਦਿਨ",
      weeklyTrend: "ਹਫ਼ਤਾਵਾਰੀ ਪੈਟਰਨ",
      trendImproving: "ਹਫ਼ਤੇ ਦੀ ਸ਼ੁਰੂਆਤ ਨਾਲੋਂ ਸੁਧਾਰ ਹੋ ਰਿਹਾ ਹੈ",
      trendWorsening: "ਪਿਛਲੇ ਕੁਝ ਦਿਨਾਂ ਵਿੱਚ ਸਮੌਗ ਵਧਿਆ ਹੈ",
      trendSteady: "ਇਸ ਹਫ਼ਤੇ ਲਗਭਗ ਸਥਿਰ ਮੌਸਮੀ ਪੈਟਰਨ",
      avgAqiSeries: "ਰੋਜ਼ਾਨਾ ਔਸਤ AQI",
      peakAqiSeries: "ਰੋਜ਼ਾਨਾ ਵੱਧ AQI",
      dailyBreakdownTitle: "ਪਿਛਲੇ 7 ਦਿਨਾਂ ਦਾ ਵੇਰਵਾ",
      colDate: "ਦਿਨ",
      colAvgAqi: "ਔਸਤ AQI",
      colPeakAqi: "ਵੱਧ AQI",
      colAvgPm25: "ਔਸਤ PM2.5",
      colStatus: "ਹਵਾ ਸਥਿਤੀ",
      historyEmpty: "ਇਸ ਟਿਕਾਣੇ ਲਈ ਪਿਛਲੇ 7 ਦਿਨਾਂ ਦਾ ਡਾਟਾ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
    },
    routines: {
      title: "ਨਿੱਜੀ ਘੱਟ-ਪ੍ਰਦੂਸ਼ਣ ਰੁਟੀਨ ਅਤੇ ਪਲਾਨ",
      subtitle: "ਤੁਹਾਡੇ ਪਰਿਵਾਰ, ਸਮੇਂ ਅਤੇ ਬਜਟ ਮੁਤਾਬਕ ਆਸਾਨ ਰੋਜ਼ਾਨਾ ਅਤੇ ਹਫ਼ਤਾਵਾਰੀ ਯੋਜਨਾਵਾਂ।",
      generateBtn: "ਏਆਈ ਪਲਾਨ ਬਣਾਓ",
      generating: "ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਲਈ ਪਲਾਨ ਬਣ ਰਿਹਾ ਹੈ...",
      addAllTasks: "ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜੋ",
      addedToChecklist: "ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ",
      lowEmissionTitle: "ਘੱਟ ਧੂੰਏਂ ਵਾਲੇ ਸਫ਼ਰ ਅਤੇ ਸਕੂਲ ਰੂਟ",
      exerciseSwapTitle: "ਘਰ ਦੇ ਅੰਦਰ ਕਸਰਤ ਦੇ ਵਧੀਆ ਵਿਕਲਪ",
      planTypes: {
        daily_routine: { label: "ਰੋਜ਼ਾਨਾ ਰੁਟੀਨ", shortDesc: "ਸਵੇਰ, ਦੁਪਹਿਰ ਅਤੇ ਸ਼ਾਮ ਦੀ ਸੁਰੱਖਿਅਤ ਯੋਜਨਾ" },
        weekly_wellness: { label: "ਹਫ਼ਤਾਵਾਰੀ ਸਿਹਤ", shortDesc: "ਸਰਦੀਆਂ ਦੇ ਸਮੌਗ ਲਈ 7 ਦਿਨ ਦੀਆਂ ਆਦਤਾਂ" },
        commute_plan: { label: "ਸਕੂਲ ਤੇ ਕੰਮ ਸਫ਼ਰ", shortDesc: "ਘੱਟ ਪ੍ਰਦੂਸ਼ਣ ਵਾਲੇ ਰਸਤੇ ਅਤੇ ਕਾਰਪੂਲ" },
        indoor_checklist: { label: "ਘਰ ਦੀ ਹਵਾ ਚੈੱਕਲਿਸਟ", shortDesc: "ਵੈਂਟੀਲੇਸ਼ਨ, ਰਸੋਈ ਅਤੇ ਪਿਊਰੀਫਾਇਰ ਸੰਭਾਲ" },
        budget_upgrade: { label: "ਬਜਟ ਸੁਧਾਰ ਪਲਾਨ", shortDesc: "ਪਹਿਲਾਂ ਮੁਫ਼ਤ ਤਰੀਕੇ, ਫਿਰ ਕਿਫ਼ਾਇਤੀ ਸਾਮਾਨ" },
        winter_preparedness: { label: "ਸਰਦੀ ਸਮੌਗ ਤਿਆਰੀ", shortDesc: "ਵੱਧ AQI ਵਾਲੇ ਦਿਨਾਂ ਲਈ ਸ਼ਾਂਤ ਤਿਆਰੀ" },
      },
    },
    indoor: {
      title: "ਘਰ ਦੀ ਹਵਾ ਸਹਾਇਕ",
      subtitle: "ਹਰ ਘਰ ਅਤੇ ਬਜਟ ਲਈ ਵਿਗਿਆਨਕ ਤੌਰ ਤੇ ਸਾਬਤ ਅਤੇ ਆਸਾਨ ਤਰੀਕੇ।",
      windowAdvisorTitle: "ਸਮਾਰਟ ਖਿੜਕੀ ਅਤੇ ਵੈਂਟੀਲੇਸ਼ਨ ਸਲਾਹਕਾਰ",
      ventilationGuidance: "ਖਿੜਕੀਆਂ ਖੋਲ੍ਹਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਹਾਲਾਤ ਵੇਖੋ। ਖਾਣਾ ਬਣਾਉਂਦੇ ਵੇਲੇ ਐਗਜ਼ੌਸਟ ਚਲਾਓ ਅਤੇ ਬਾਹਰੀ ਪ੍ਰਦੂਸ਼ਣ ਵੱਧ ਹੋਣ ਤੇ ਸਥਾਨਕ ਸਲਾਹ ਮੰਨੋ।",
      ventilationUnknown: "ਬਾਹਰੀ ਹਵਾ ਦੀ ਗੁਣਵੱਤਾ ਉਪਲਬਧ ਨਹੀਂ",
      openWindows: "ਖਿੜਕੀ ਖੋਲ੍ਹਣ ਦਾ ਵਧੀਆ ਸਮਾਂ",
      keepClosed: "ਫਿਲਹਾਲ ਖਿੜਕੀਆਂ ਬੰਦ ਰੱਖੋ",
      briefVentilation: "ਸਿਰਫ਼ 10 ਮਿੰਟ ਲਈ ਹਲਕੀ ਹਵਾਦਾਰੀ",
      calculatorTitle: "ਕਮਰੇ ਦੇ ਆਕਾਰ ਅਤੇ ਬਜਟ ਮੁਤਾਬਕ ਪਿਊਰੀਫਾਇਰ ਗਾਈਡ",
      roomSizeLabel: "ਕਮਰੇ ਦਾ ਖੇਤਰਫਲ (ਵਰਗ ਫੁੱਟ)",
      recommendedCadr: "ਸਮੌਗ ਵਾਲੇ ਦਿਨਾਂ ਲਈ CADR",
      purifierPlacementTitle: "ਪਿਊਰੀਫਾਇਰ ਰੱਖਣ ਦੀ ਸਹੀ ਥਾਂ",
      filterTrackerTitle: "ਫਿਲਟਰ ਦੀ ਸੰਭਾਲ ਅਤੇ ਘੱਟ-ਖਰਚ ਉਪਾਅ",
      addFilterReminder: "ਫਿਲਟਰ ਜਾਂਚ ਰੀਮਾਈਂਡਰ ਜੋੜੋ",
      sourceControlTitle: "ਘਰ ਦੇ ਅੰਦਰ ਪ੍ਰਦੂਸ਼ਣ ਦੇ ਸਰੋਤ ਘਟਾਓ",
      evidenceTitle: "ਵਿਗਿਆਨਕ ਸਪਸ਼ਟਤਾ: ਸਮੌਗ ਵਿੱਚ ਅਸਲ ਵਿੱਚ ਕੀ ਕੰਮ ਕਰਦਾ ਹੈ",
      provenHeading: "ਵਿਗਿਆਨਕ ਤੌਰ ਤੇ ਸਾਬਤ ਉਪਾਅ",
      optionalHeading: "ਵਿਕਲਪਿਕ ਜੀਵਨ-ਸ਼ੈਲੀ ਸੁਝਾਅ (ਸਮੌਗ ਫਿਲਟਰ ਨਹੀਂ)",
    },
    scan: {
      title: "ਫੋਟੋ ਅਤੇ ਵੀਡੀਓ ਨਾਲ ਕਮਰੇ ਦੀ ਜਾਂਚ",
      subtitle: "ਬੈੱਡਰੂਮ, ਰਸੋਈ ਜਾਂ ਖਿੜਕੀ ਦੀ ਫੋਟੋ ਜਾਂ ਛੋਟਾ ਵੀਡੀਓ ਅੱਪਲੋਡ ਕਰੋ ਅਤੇ ਪਿਊਰੀਫਾਇਰ ਰੱਖਣ ਦੀ ਸਹੀ ਥਾਂ ਜਾਣੋ।",
      uploadTitle: "ਕਮਰੇ ਦੀ ਫੋਟੋ ਜਾਂ ਛੋਟਾ ਵੀਡੀਓ ਅੱਪਲੋਡ ਕਰੋ",
      uploadHint: "JPG, PNG, WebP, MP4 ਜਾਂ WebM (20 MB ਤੱਕ)",
      roomTypeLabel: "ਕਮਰੇ ਦੀ ਕਿਸਮ",
      noteLabel: "ਕੋਈ ਖ਼ਾਸ ਸਵਾਲ? (ਵਿਕਲਪਿਕ)",
      notePlaceholder: "ਜਿਵੇਂ: ਬੱਚੇ ਦੇ ਬੈੱਡ ਕੋਲ ਪਿਊਰੀਫਾਇਰ ਕਿੱਥੇ ਰੱਖੀਏ?",
      analyzeBtn: "ਕਮਰੇ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ",
      analyzing: "ਕਮਰੇ ਦੀ ਬਣਤਰ ਅਤੇ ਹਵਾ ਦਾ ਰਾਹ ਵੇਖ ਰਹੇ ਹਾਂ...",
      observationsTitle: "ਫੋਟੋ/ਵੀਡੀਓ ਵਿੱਚ ਕੀ ਦਿਖਾਈ ਦੇ ਰਿਹਾ ਹੈ",
      placementTitle: "ਏਅਰ ਪਿਊਰੀਫਾਇਰ ਰੱਖਣ ਦੀ ਸਹੀ ਥਾਂ",
      improvementsTitle: "ਆਸਾਨ ਸੁਧਾਰ ਦੇ ਤਰੀਕੇ",
      scopeTitle: "ਵਿਜ਼ੂਅਲ ਜਾਂਚ ਦੀਆਂ ਸੀਮਾਵਾਂ",
      canDetect: "ਫੋਟੋ/ਵੀਡੀਓ ਤੋਂ ਕੀ ਪਤਾ ਲੱਗ ਸਕਦਾ ਹੈ",
      cannotDetect: "ਫੋਟੋ/ਵੀਡੀਓ ਕੀ ਨਹੀਂ ਮਾਪ ਸਕਦੇ",
      addTipToChecklist: "ਸੁਝਾਅ ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜੋ",
    },
    coach: {
      title: "ਏਆਈ ਪਰਿਵਾਰਕ ਹਵਾ-ਗੁਣਵੱਤਾ ਕੋਚ",
      subtitle: "ਆਸਾਨ ਭਾਸ਼ਾ ਵਿੱਚ ਕੁਝ ਵੀ ਪੁੱਛੋ। ਜਵਾਬ ਅੱਜ ਦੇ ਲਾਈਵ AQI, ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਅਤੇ ਬਜਟ ਮੁਤਾਬਕ ਮਿਲਣਗੇ।",
      inputPlaceholder: "ਆਪਣੇ ਪਰਿਵਾਰ ਲਈ ਸਵਾਲ ਪੁੱਛੋ...",
      sendBtn: "ਪੁੱਛੋ",
      thinking: "ਅੱਜ ਦੇ ਹਾਲਾਤ ਮੁਤਾਬਕ ਸਲਾਹ ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ...",
      readAloud: "ਸੁਣੋ",
      stopAudio: "ਰੋਕੋ",
      addTask: "ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜੋ",
      added: "ਜੋੜਿਆ ਗਿਆ",
      provenTag: "ਸਾਬਤ ਉਪਾਅ",
      lifestyleTag: "ਜੀਵਨ-ਸ਼ੈਲੀ ਸੁਝਾਅ",
      starterQuestions: [
        "ਕੀ ਅੱਜ ਮੇਰੇ ਪਰਿਵਾਰ ਲਈ ਬਾਹਰ ਜਾਣਾ ਸੁਰੱਖਿਅਤ ਹੈ?",
        "ਮੈਨੂੰ ਆਪਣੇ ਬੱਚੇ ਨੂੰ ਸਕੂਲ ਕਦੋਂ ਲੈ ਕੇ ਜਾਣਾ ਚਾਹੀਦਾ ਹੈ?",
        "ਮੈਂ ਆਪਣੇ ਬੈੱਡਰੂਮ ਦੀ ਹਵਾ ਕਿਵੇਂ ਬਿਹਤਰ ਬਣਾ ਸਕਦਾ ਹਾਂ?",
        "ਮਹਿੰਗੇ ਪਿਊਰੀਫਾਇਰ ਤੋਂ ਬਿਨਾਂ ਘਰ ਦਾ ਪ੍ਰਦੂਸ਼ਣ ਕਿਵੇਂ ਘਟਾਈਏ?",
        "ਗੰਭੀਰ ਸਮੌਗ ਦੌਰਾਨ ਸਾਨੂੰ ਆਪਣੀ ਰੁਟੀਨ ਵਿੱਚ ਕੀ ਬਦਲਣਾ ਚਾਹੀਦਾ ਹੈ?",
        "ਇਸ ਵੇਲੇ ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਕੰਮ ਕੀ ਹੈ ਜੋ ਮੈਨੂੰ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ?",
      ],
    },
    voice: {
      title: "ਹੈਂਡਸ-ਫ੍ਰੀ ਵੌਇਸ ਸਾਥੀ",
      subtitle: "ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਬੋਲੋ। ਅੱਜ ਦੇ ਮੌਸਮ ਬਾਰੇ ਪੁੱਛੋ ਜਾਂ ਫਿਲਟਰ ਰੀਮਾਈਂਡਰ ਜੋੜੋ।",
      tapToSpeak: "ਬੋਲਣ ਲਈ ਟੈਪ ਕਰੋ",
      listening: "ਸੁਣ ਰਹੇ ਹਾਂ... ਭੇਜਣ ਲਈ ਦੁਬਾਰਾ ਟੈਪ ਕਰੋ",
      processing: "ਤੁਹਾਡੀ ਗੱਲ ਸਮਝ ਰਹੇ ਹਾਂ...",
      speaking: "ਜਵਾਬ ਸੁਣਾ ਰਹੇ ਹਾਂ...",
      stopSpeaking: "ਆਵਾਜ਼ ਰੋਕੋ",
      autoReadLabel: "ਜਵਾਬ ਆਪਣੇ ਆਪ ਪੜ੍ਹ ਕੇ ਸੁਣਾਓ",
      quickPrompts: [
        "ਅੱਜ ਮੇਰੇ ਪਰਿਵਾਰ ਨੂੰ ਕੀ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ?",
        "ਮੌਜੂਦਾ ਪ੍ਰਦੂਸ਼ਣ ਦਾ ਛੋਟਾ ਸਾਰ ਦੱਸੋ।",
        "ਘਰ ਦੀ ਹਵਾ ਸੁਧਾਰਨ ਲਈ ਕਿਹੜੇ ਕੰਮ ਬਾਕੀ ਹਨ?",
        "ਬੈੱਡਰੂਮ ਦਾ ਏਅਰ ਪਿਊਰੀਫਾਇਰ ਫਿਲਟਰ ਬਦਲਣਾ ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜੋ।",
      ],
      taskAddedNotice: "ਪਰਿਵਾਰ ਦੀ ਚੈੱਕਲਿਸਟ ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ",
      typeInsteadPlaceholder: "ਜਾਂ ਇੱਥੇ ਲਿਖ ਕੇ ਪੁੱਛੋ...",
    },
    personalize: {
      title: "VayuCare ਨੂੰ ਆਪਣੇ ਮੁਤਾਬਕ ਢਾਲੋ",
      subtitle: "ਭਾਸ਼ਾ, ਸ਼ੈਲੀ ਅਤੇ ਪਰਿਵਾਰਕ ਜਾਣਕਾਰੀ ਚੁਣੋ।",
      personaLabel: "ਤੁਸੀਂ ਕਿਸ ਲਈ ਯੋਜਨਾ ਬਣਾ ਰਹੇ ਹੋ?",
      styleLabel: "ਅਨੁਭਵ ਦੀ ਸ਼ੈਲੀ",
      languageLabel: "ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ",
      familyLabel: "ਪਰਿਵਾਰ ਦੇ ਮੈਂਬਰ ਅਤੇ ਸੰਵੇਦਨਸ਼ੀਲਤਾ",
      homeLabel: "ਘਰ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਸਫ਼ਰ",
      budgetLabel: "ਬਜਟ ਤਰਜੀਹ",
      saveClose: "ਸੇਵ ਕਰੋ",
      personas: {
        parent: { title: "ਮਾਤਾ-ਪਿਤਾ / ਦੇਖਭਾਲ", desc: "ਬੱਚਿਆਂ ਦਾ ਸਕੂਲ, ਸੁਰੱਖਿਅਤ ਖੇਡ ਅਤੇ ਬੈੱਡਰੂਮ ਦੀ ਹਵਾ" },
        professional: { title: "ਰੁਝੇਵੇਂ ਵਾਲਾ ਪੇਸ਼ੇਵਰ", desc: "ਤੇਜ਼ ਸਾਰ ਅਤੇ ਦਫ਼ਤਰ ਜਾਣ ਦਾ ਸਹੀ ਸਮਾਂ" },
        organizer: { title: "ਪਰਿਵਾਰ ਸਿਹਤ ਪ੍ਰਬੰਧਕ", desc: "ਬੱਚਿਆਂ, ਵੱਡਿਆਂ ਅਤੇ ਬਜ਼ੁਰਗਾਂ ਦੀ ਸਾਂਝੀ ਸੰਭਾਲ" },
        budget: { title: "ਬਜਟ-ਸੁਚੇਤ ਘਰ", desc: "ਪਹਿਲਾਂ ਮੁਫ਼ਤ ਅਤੇ ਘੱਟ ਖਰਚ ਵਾਲੇ ਅਸਰਦਾਰ ਤਰੀਕੇ" },
        first_timer: { title: "ਪਹਿਲੀ ਵਾਰ AQI ਸਿੱਖ ਰਹੇ", desc: "ਸੌਖੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸ਼ਾਂਤ ਜਾਣਕਾਰੀ" },
      },
      styles: {
        calm: { title: "ਸ਼ਾਂਤ ਅਤੇ ਭਰੋਸੇਮੰਦ", desc: "ਹਲਕੇ ਰੰਗ ਅਤੇ ਆਰਾਮਦਾਇਕ ਪੜ੍ਹਨ-ਸ਼ੈਲੀ" },
        data: { title: "ਡਾਟਾ ਅਤੇ ਵਿਸਤ੍ਰਿਤ", desc: "ਸਪਸ਼ਟ ਅੰਕੜੇ ਅਤੇ ਪ੍ਰਦੂਸ਼ਕਾਂ ਦਾ ਵੇਰਵਾ" },
        minimal: { title: "ਸਾਦਾ ਅਤੇ ਵਿਹਾਰਕ", desc: "ਸਿਰਫ਼ ਜ਼ਰੂਰੀ ਕੰਮ, ਬਿਨਾਂ ਕਿਸੇ ਉਲਝਣ ਦੇ" },
        playful: { title: "ਪਰਿਵਾਰ-ਅਨੁਕੂਲ", desc: "ਉਤਸ਼ਾਹਜਨਕ ਅਤੇ ਬੱਚਿਆਂ-ਅਨੁਕੂਲ ਸੁਝਾਅ" },
        wellness: { title: "ਪ੍ਰੀਮੀਅਮ ਵੈੱਲਨੈੱਸ", desc: "ਸੁਕੂਨ ਭਰੀ ਸ਼ੈਲੀ ਅਤੇ ਸੰਤੁਲਨ" },
      },
    },
    defaultChecklist: [
      { title: "ਖਾਣਾ ਬਣਾਉਣ ਜਾਂ ਤੜਕਾ ਲਾਉਣ ਤੋਂ 5 ਮਿੰਟ ਪਹਿਲਾਂ ਚਿਮਨੀ/ਐਗਜ਼ੌਸਟ ਚਲਾਓ", category: "indoor" },
      { title: "ਦਰਵਾਜ਼ੇ ਕੋਲ ਚੰਗੀ ਤਰ੍ਹਾਂ ਫਿੱਟ ਹੋਣ ਵਾਲੇ N95/KF94 ਮਾਸਕ ਰੱਖੋ", category: "commute" },
      { title: "ਸੁੱਕੇ ਝਾੜੂ ਦੀ ਥਾਂ ਗਿੱਲਾ ਪੋਚਾ ਲਗਾਓ", category: "indoor" },
      { title: "ਏਅਰ ਪਿਊਰੀਫਾਇਰ ਦਾ ਬਾਹਰੀ ਪ੍ਰੀ-ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ", category: "maintenance" },
    ],
  },
};
