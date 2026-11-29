import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Mic, Send, Square, Volume2, VolumeX, X } from "lucide-react";
import type { AirQualityData, ChecklistItem, FamilyProfile, LanguageCode, VoiceTurn } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { speakWithGeminiOrFallback, stopSpokenAudio } from "../lib/aqi";

interface VoiceAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  airQuality: AirQualityData | null;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  checklist: ChecklistItem[];
  onAddTask: (title: string, category?: ChecklistItem["category"], addedBy?: ChecklistItem["addedBy"]) => void;
}

export function VoiceAssistantDrawer({
  open,
  onClose,
  airQuality,
  profile,
  language,
  t,
  checklist,
  onAddTask,
}: VoiceAssistantDrawerProps) {
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [typedInput, setTypedInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!open) {
      stopRecordingCleanup();
      stopSpokenAudio();
      setIsSpeaking(false);
    }
  }, [open]);

  const stopRecordingCleanup = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  const processVoiceQuery = async (transcript: string) => {
    const cleaned = transcript.trim();
    if (!cleaned) return;

    setError(null);
    const userTurn: VoiceTurn = {
      id: `vu_${Date.now()}`,
      role: "user",
      text: cleaned,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const nextHistory = [...turns, userTurn];
    setTurns(nextHistory);
    setIsProcessing(true);

    try {
      const res = await fetch("/api/ai/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: cleaned,
          history: nextHistory.map((tr) => ({ role: tr.role, text: tr.text })),
          airQuality,
          profile,
          checklist,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Voice assistant could not respond right now.");
      }

      const addedTask = typeof data.taskToAdd === "string" && data.taskToAdd.trim() ? data.taskToAdd.trim() : undefined;
      if (addedTask) {
        const validCat: ChecklistItem["category"] =
          data.taskCategory === "outdoor" || data.taskCategory === "maintenance" || data.taskCategory === "commute"
            ? data.taskCategory
            : "indoor";
        onAddTask(addedTask, validCat, "voice");
      }

      const replyText = data.spokenReply || "Here is your update.";
      const assistantTurn: VoiceTurn = {
        id: `va_${Date.now()}`,
        role: "assistant",
        text: replyText,
        addedTask,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setTurns((prev) => [...prev, assistantTurn]);
      setIsProcessing(false);

      if (autoSpeak) {
        setIsSpeaking(true);
        await speakWithGeminiOrFallback(replyText, language, profile.experienceStyle, () => {
          setIsSpeaking(false);
        });
      }
    } catch (err) {
      setIsProcessing(false);
      setError(err instanceof Error ? err.message : "Could not process voice request.");
    }
  };

  const handleToggleMicrophone = async () => {
    setError(null);
    if (isSpeaking) {
      stopSpokenAudio();
      setIsSpeaking(false);
    }

    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone recording is not available in this browser. You can tap a quick prompt or type below.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 400) return;

        setIsProcessing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const s = String(reader.result || "");
              resolve(s.includes(",") ? s.split(",")[1] : s);
            };
            reader.onerror = () => reject(new Error("Could not read recording"));
            reader.readAsDataURL(blob);
          });

          const transRes = await fetch("/api/ai/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType, language }),
          });
          const transData = await transRes.json();
          if (!transRes.ok) {
            throw new Error(transData.error || "Could not transcribe audio.");
          }
          if (!transData.transcript) {
            setIsProcessing(false);
            setError("Didn't catch clear speech — please try speaking a little closer to your microphone.");
            return;
          }
          await processVoiceQuery(transData.transcript);
        } catch (err) {
          setIsProcessing(false);
          setError(err instanceof Error ? err.message : "Could not process audio recording.");
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setError("Microphone access was denied. Enable microphone permission or use the quick voice prompts below.");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.voice.title}
        className="w-full max-w-lg bg-[var(--vc-surface)] h-full flex flex-col border-l border-[var(--vc-border)] shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--vc-border)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-medium text-[var(--vc-ink)]">{t.voice.title}</h2>
            <p className="text-xs leading-relaxed text-[var(--vc-ink-muted)]">{t.voice.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice assistant"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auto-Read Toggle & Live Context */}
        <div className="px-6 py-3 bg-[var(--vc-surface-subtle)]/70 border-b border-[var(--vc-border)] flex items-center justify-between gap-3 text-xs">
          <span className="text-[var(--vc-ink-muted)]">
            {airQuality?.location.name || "City"} · AQI{" "}
            <strong className="font-mono-tabular text-[var(--vc-ink)]">{airQuality?.current.aqi ?? "--"}</strong>
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--vc-ink)] select-none">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="accent-[var(--vc-accent)] w-4 h-4"
            />
            <span>{t.voice.autoReadLabel}</span>
          </label>
        </div>

        {/* Conversation History */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {turns.length === 0 ? (
            <div className="space-y-4 pt-2">
              <p className="text-xs font-medium text-[var(--vc-ink-muted)]">Try saying or tapping:</p>
              <div className="space-y-2">
                {t.voice.quickPrompts.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => processVoiceQuery(qp)}
                    className="w-full text-left px-4 py-3 rounded-xl border border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)] text-sm text-[var(--vc-ink)] transition-colors min-h-[44px]"
                  >
                    &ldquo;{qp}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((turn) => (
              <div
                key={turn.id}
                className={`space-y-1.5 ${turn.role === "user" ? "pl-8 text-right" : "pr-4"}`}
              >
                <div
                  className={`inline-block rounded-2xl px-4 py-3 text-sm leading-relaxed text-left ${
                    turn.role === "user"
                      ? "bg-[var(--vc-accent)] text-white"
                      : "bg-[var(--vc-surface-subtle)] text-[var(--vc-ink)]"
                  }`}
                >
                  <p>{turn.text}</p>
                  {turn.addedTask && (
                    <p className="mt-2 pt-2 border-t border-[var(--vc-border)] text-xs font-medium text-emerald-800 inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {t.voice.taskAddedNotice}: {turn.addedTask}
                      </span>
                    </p>
                  )}
                </div>
                {turn.role === "assistant" && (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSpeaking(true);
                        speakWithGeminiOrFallback(turn.text, language, profile.experienceStyle, () =>
                          setIsSpeaking(false)
                        );
                      }}
                      className="text-xs text-[var(--vc-ink-muted)] hover:text-[var(--vc-ink)] inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Replay</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}

          {isProcessing && (
            <div className="flex items-center gap-2 text-sm text-[var(--vc-ink-muted)]">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--vc-accent)]" />
              <span>{t.voice.processing}</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}
        </div>

        {/* Hands-Free Mic Trigger + Text Fallback */}
        <div className="p-5 border-t border-[var(--vc-border)] bg-[var(--vc-surface)] space-y-3">
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleToggleMicrophone}
              className={`flex-1 py-3.5 px-5 rounded-2xl text-sm font-medium inline-flex items-center justify-center gap-2.5 min-h-[52px] transition-all ${
                isRecording
                  ? "bg-red-700 hover:bg-red-800 text-white"
                  : "vc-btn-primary"
              } disabled:opacity-50`}
            >
              {isRecording ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-5 h-5" />}
              <span>{isRecording ? t.voice.listening : t.voice.tapToSpeak}</span>
            </button>

            {isSpeaking && (
              <button
                type="button"
                onClick={() => {
                  stopSpokenAudio();
                  setIsSpeaking(false);
                }}
                className="px-4 py-3.5 rounded-2xl border border-[var(--vc-border)] text-sm font-medium text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] inline-flex items-center gap-1.5 min-h-[52px] whitespace-nowrap"
              >
                <VolumeX className="w-4 h-4" />
                <span>{t.voice.stopSpeaking}</span>
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!typedInput.trim()) return;
              const txt = typedInput;
              setTypedInput("");
              processVoiceQuery(txt);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder={t.voice.typeInsteadPlaceholder}
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-[var(--vc-ink)] placeholder:text-[var(--vc-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--vc-accent)]/30"
            />
            <button
              type="submit"
              disabled={isProcessing || !typedInput.trim()}
              aria-label="Send command"
              className="px-3.5 py-2.5 rounded-xl border border-[var(--vc-border)] text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] min-w-[44px] min-h-[44px] flex items-center justify-center disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
