import { useRef, useState } from "react";
import { Camera, Check, Film, Info, Loader2, Plus, Upload } from "lucide-react";
import type { AirQualityData, ChecklistItem, FamilyProfile, LanguageCode, RoomAnalysisResult } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { MAX_ROOM_MEDIA_BYTES, ROOM_MEDIA_TYPES } from "../lib/media";

interface RoomVisionAnalyzerProps {
  airQuality: AirQualityData | null;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  onAddTask: (title: string, category?: ChecklistItem["category"], addedBy?: ChecklistItem["addedBy"]) => void;
}

const ROOM_TYPES = [
  { id: "bedroom", label: "Bedroom" },
  { id: "living_room", label: "Living Room" },
  { id: "kitchen", label: "Kitchen" },
  { id: "kids_room", label: "Kids' Room" },
  { id: "window_balcony", label: "Window / Balcony" },
];

export function RoomVisionAnalyzer({ airQuality, profile, language, t, onAddTask }: RoomVisionAnalyzerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [roomType, setRoomType] = useState("bedroom");
  const [userNote, setUserNote] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaBase64, setMediaBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RoomAnalysisResult | null>(null);
  const [taskAdded, setTaskAdded] = useState(false);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setTaskAdded(false);

    if (!ROOM_MEDIA_TYPES.includes(file.type)) {
      setError("Please choose a photo (JPG, PNG, WebP) or short video (MP4, WebM, MOV).");
      return;
    }
    if (file.size > MAX_ROOM_MEDIA_BYTES) {
      setError("File is larger than 20 MB. Please choose a shorter clip or a standard photo.");
      return;
    }

    setFileName(file.name);
    setMimeType(file.type);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64Part = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      setMediaBase64(base64Part);
    };
    reader.onerror = () => {
      setError("Could not read this file. Please try another photo or short video.");
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!mediaBase64 || !mimeType) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/analyze-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaBase64,
          mimeType,
          roomType,
          userNote,
          airQuality,
          profile,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not analyze this room right now.");
      }
      setResult(data as RoomAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze this room right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSuggestedTask = () => {
    if (!result?.suggestedChecklistTask) return;
    onAddTask(result.suggestedChecklistTask, "indoor", "ai");
    setTaskAdded(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="vc-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs text-[var(--vc-ink-muted)]">
            {t.utility.aiGuidanceLabel} · Photo &amp; Short Video Vision
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--vc-ink)] text-balance">
            {t.scan.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--vc-ink-muted)] max-w-2xl">
            {t.scan.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload Dropzone & Preview */}
          <div className="lg:col-span-6 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept={ROOM_MEDIA_TYPES.join(",")}
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />

            {previewUrl ? (
              <div className="rounded-2xl overflow-hidden border border-[var(--vc-border)] bg-slate-950 relative">
                {mimeType?.startsWith("video/") ? (
                  <video src={previewUrl} controls className="w-full max-h-72 object-contain mx-auto" />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Uploaded room preview for indoor air layout analysis"
                    className="w-full max-h-72 object-cover"
                  />
                )}
                <div className="p-3 bg-white border-t border-[var(--vc-border)] flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-[var(--vc-ink-muted)]">{fileName}</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-medium text-[var(--vc-accent)] hover:underline whitespace-nowrap shrink-0"
                  >
                    Replace file
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-[var(--vc-border)] hover:border-[var(--vc-accent)] bg-[var(--vc-surface-subtle)]/60 p-10 text-center transition-colors flex flex-col items-center gap-3 min-h-[240px] justify-center"
              >
                <div className="flex items-center gap-3 text-[var(--vc-accent)]">
                  <Camera className="w-7 h-7" />
                  <Film className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[var(--vc-ink)]">{t.scan.uploadTitle}</p>
                  <p className="text-xs text-[var(--vc-ink-muted)]">{t.scan.uploadHint}</p>
                </div>
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--vc-accent)]">
                  <Upload className="w-3.5 h-3.5" />
                  Choose photo or video
                </span>
              </button>
            )}
          </div>

          {/* Room Context Form */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[var(--vc-ink)]">{t.scan.roomTypeLabel}</p>
              <div className="flex flex-wrap gap-2">
                {ROOM_TYPES.map((rm) => (
                  <button
                    key={rm.id}
                    type="button"
                    aria-pressed={roomType === rm.id}
                    onClick={() => setRoomType(rm.id)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                      roomType === rm.id
                        ? "border-[var(--vc-accent)] bg-[var(--vc-accent-soft)] text-[var(--vc-ink)]"
                        : "border-[var(--vc-border)] bg-white text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)]"
                    }`}
                  >
                    {rm.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="room-scan-note" className="text-sm font-medium text-[var(--vc-ink)]">
                {t.scan.noteLabel}
              </label>
              <textarea
                id="room-scan-note"
                rows={3}
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                placeholder={t.scan.notePlaceholder}
                className="w-full px-4 py-3 rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-sm text-[var(--vc-ink)] placeholder:text-[var(--vc-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--vc-accent)]/30"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!mediaBase64 || loading}
              className="vc-btn-primary w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              <span>{loading ? t.scan.analyzing : t.scan.analyzeBtn}</span>
            </button>

            {/* Clear upfront transparency note */}
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--vc-ink-muted)] pt-1">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--vc-accent)]" />
              <p>
                Photos and videos help evaluate layout, window sealing, cooking vents, visible dust traps, and purifier placement—they cannot measure invisible PM2.5 particles or gases.
              </p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Structured AI Vision Results */}
      {result && (
        <section className="vc-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--vc-border)]">
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--vc-ink-muted)]">Visual Indoor Layout Review</p>
              <h2 className="font-display text-2xl font-medium text-[var(--vc-ink)]">
                {t.scan.observationsTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--vc-ink-muted)] max-w-3xl">
                {result.roomSummary}
              </p>
            </div>
            {result.suggestedChecklistTask && (
              <button
                type="button"
                disabled={taskAdded}
                onClick={handleAddSuggestedTask}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[44px] ${
                  taskAdded
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "vc-btn-primary"
                }`}
              >
                {taskAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{taskAdded ? t.routines.addedToChecklist : t.scan.addTipToChecklist}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--vc-ink)]">Visible layout &amp; ventilation observations</h3>
              <ul className="space-y-2 text-sm text-[var(--vc-ink-muted)] leading-relaxed">
                {result.visibleObservations?.map((obs, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[var(--vc-accent)] font-semibold" aria-hidden="true">
                      —
                    </span>
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 vc-surface-subtle p-5 space-y-2">
              <p className="text-xs font-medium text-[var(--vc-ink-muted)]">{t.scan.placementTitle}</p>
              <p className="text-base font-semibold text-[var(--vc-ink)]">
                {result.purifierPlacement?.recommendedSpot}
              </p>
              <p className="text-sm leading-relaxed text-[var(--vc-ink-muted)]">
                {result.purifierPlacement?.reasoning}
              </p>
            </div>
          </div>

          {/* Practical Improvements */}
          <div className="pt-5 border-t border-[var(--vc-border)] space-y-4">
            <h3 className="text-base font-semibold text-[var(--vc-ink)]">{t.scan.improvementsTitle}</h3>
            <div className="divide-y divide-[var(--vc-border)]">
              {result.practicalImprovements?.map((imp, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div className="space-y-0.5 max-w-2xl">
                    <p className="text-sm font-semibold text-[var(--vc-ink)]">{imp.title}</p>
                    <p className="text-sm text-[var(--vc-ink-muted)] leading-relaxed">{imp.action}</p>
                  </div>
                  <span className="text-xs font-medium text-[var(--vc-ink-muted)] whitespace-nowrap shrink-0">
                    {imp.costLevel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Honest Scope Box */}
          <div className="pt-5 border-t border-[var(--vc-border)] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
            <div className="space-y-1">
              <p className="font-semibold text-[var(--vc-ink)]">{t.scan.canDetect}</p>
              <p className="text-[var(--vc-ink-muted)]">{result.whatVisionCanDetermine}</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[var(--vc-ink)]">{t.scan.cannotDetect}</p>
              <p className="text-[var(--vc-ink-muted)]">{result.whatVisionCannotDetermine}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
