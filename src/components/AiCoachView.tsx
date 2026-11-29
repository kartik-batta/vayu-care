import { useState } from "react";
import { Check, Loader2, Plus, Send, Volume2, VolumeX } from "lucide-react";
import type { AirQualityData, ChecklistItem, CoachMessage, CoachStructuredReply, FamilyProfile, LanguageCode } from "../types";
import type { TranslationPack } from "../i18n/translations";
import { speakWithGeminiOrFallback, stopSpokenAudio } from "../lib/aqi";

interface AiCoachViewProps {
  airQuality: AirQualityData | null;
  profile: FamilyProfile;
  language: LanguageCode;
  t: TranslationPack;
  checklist: ChecklistItem[];
  messages: CoachMessage[];
  onAppendMessages: (newMsgs: CoachMessage[]) => void;
  onAddTask: (title: string, category?: ChecklistItem["category"], addedBy?: ChecklistItem["addedBy"]) => void;
}

export function AiCoachView({
  airQuality,
  profile,
  language,
  t,
  checklist,
  messages,
  onAppendMessages,
  onAddTask,
}: AiCoachViewProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [addedTaskIds, setAddedTaskIds] = useState<Record<string, boolean>>({});

  const sendQuestion = async (questionText: string) => {
    const cleaned = questionText.trim();
    if (!cleaned || loading) return;

    setInput("");
    setError(null);
    const userMsg: CoachMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      text: cleaned,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    onAppendMessages([userMsg]);
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.structured ? m.structured.summary : m.text,
      }));

      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: cleaned,
          history,
          airQuality,
          profile,
          checklist,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not reach the AI coach right now.");
      }
      const structured = data as CoachStructuredReply;
      const aiMsg: CoachMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        text: structured.summary || "",
        structured,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      onAppendMessages([aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the AI coach right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (msg: CoachMessage) => {
    if (speakingId === msg.id) {
      stopSpokenAudio();
      setSpeakingId(null);
      return;
    }
    const textToRead = msg.structured
      ? `${msg.structured.summary} ${(msg.structured.prioritySteps || [])
          .map((s) => `${s.title}: ${s.detail}`)
          .join(" ")}`
      : msg.text;
    setSpeakingId(msg.id);
    await speakWithGeminiOrFallback(textToRead, language, profile.experienceStyle, () => {
      setSpeakingId((prev) => (prev === msg.id ? null : prev));
    });
  };

  const handleAddSuggested = (msgId: string, task: string) => {
    onAddTask(task, "indoor", "ai");
    setAddedTaskIds((prev) => ({ ...prev, [msgId]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="vc-surface p-6 sm:p-8 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs text-[var(--vc-ink-muted)]">
            {t.utility.aiGuidanceLabel} · {airQuality?.location.name || "Your City"} · AQI{" "}
            <span className="font-mono-tabular font-medium text-[var(--vc-ink)]">
              {airQuality?.current.aqi ?? "--"}
            </span>{" "}
            · {t.personalize.personas[profile.persona].title}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--vc-ink)] text-balance">
            {t.coach.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--vc-ink-muted)] max-w-2xl">
            {t.coach.subtitle}
          </p>
        </div>

        {/* Starter Question Prompts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
          {t.coach.starterQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => sendQuestion(q)}
              className="text-left px-4 py-3 rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] hover:bg-[var(--vc-surface-subtle)] text-sm text-[var(--vc-ink)] transition-colors min-h-[48px] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </section>

      {/* Conversation Thread */}
      <section className="vc-surface p-6 sm:p-8 space-y-6">
        {messages.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="font-display text-lg text-[var(--vc-ink)]">{t.tagline}</p>
            <p className="text-sm text-[var(--vc-ink-muted)] max-w-md mx-auto">
              Choose any common question above or ask about school drop-off times, bedroom air care, or zero-cost ways to cut indoor smog.
            </p>
          </div>
        ) : (
          <div role="log" aria-label={t.coach.title} className="space-y-6">
            {messages.map((msg) => (
              <div key={msg.id} className={msg.role === "user" ? "flex justify-end" : "space-y-3"}>
                {msg.role === "user" ? (
                  <div className="max-w-xl rounded-2xl bg-[var(--vc-accent)] text-white px-5 py-3.5 text-sm leading-relaxed">
                    <p>{msg.text}</p>
                    <p className="text-[11px] text-white/70 mt-1 text-right font-mono-tabular">{msg.timestamp}</p>
                  </div>
                ) : (
                  <div className="space-y-4 pb-6 border-b border-[var(--vc-border)] last:border-b-0 last:pb-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-[var(--vc-ink-muted)]">
                          VayuCare Coach · <span className="font-mono-tabular">{msg.timestamp}</span>
                        </p>
                        <p className="text-base font-medium text-[var(--vc-ink)] leading-relaxed">
                          {msg.structured?.summary || msg.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        className="px-3 py-2 rounded-xl border border-[var(--vc-border)] text-xs font-medium text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px]"
                      >
                        {speakingId === msg.id ? (
                          <>
                            <VolumeX className="w-4 h-4" />
                            <span>{t.coach.stopAudio}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" />
                            <span>{t.coach.readAloud}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {msg.structured?.prioritySteps && msg.structured.prioritySteps.length > 0 && (
                      <ol className="divide-y divide-[var(--vc-border)] vc-surface-subtle px-5 py-2">
                        {msg.structured.prioritySteps.map((step, idx) => (
                          <li key={idx} className="py-3.5 space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-sm font-semibold text-[var(--vc-ink)]">
                                {idx + 1}. {step.title}
                              </p>
                              <span
                                className={`text-xs font-medium ${
                                  step.evidenceType === "lifestyle" ? "text-amber-700" : "text-emerald-700"
                                }`}
                              >
                                {step.evidenceType === "lifestyle" ? t.coach.lifestyleTag : t.coach.provenTag}
                              </span>
                            </div>
                            <p className="text-sm text-[var(--vc-ink-muted)] leading-relaxed">{step.detail}</p>
                          </li>
                        ))}
                      </ol>
                    )}

                    {/* Optional suggested checklist action */}
                    {msg.structured?.suggestedTask && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-[var(--vc-ink-muted)]">
                          Suggested action: <strong className="text-[var(--vc-ink)]">{msg.structured.suggestedTask}</strong>
                        </p>
                        <button
                          type="button"
                          disabled={Boolean(addedTaskIds[msg.id])}
                          onClick={() => handleAddSuggested(msg.id, msg.structured!.suggestedTask!)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap min-h-[38px] ${
                            addedTaskIds[msg.id]
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-[var(--vc-border)] hover:bg-[var(--vc-surface-subtle)] text-[var(--vc-ink)]"
                          }`}
                        >
                          {addedTaskIds[msg.id] ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{addedTaskIds[msg.id] ? t.coach.added : t.coach.addTask}</span>
                        </button>
                      </div>
                    )}

                    {msg.structured?.cautionNote && (
                      <p className="text-xs text-[var(--vc-ink-muted)] leading-relaxed">
                        {msg.structured.cautionNote}
                      </p>
                    )}

                    {/* Follow-up suggestions */}
                    {msg.structured?.followUpQuestions && msg.structured.followUpQuestions.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {msg.structured.followUpQuestions.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            disabled={loading}
                            onClick={() => sendQuestion(fq)}
                            className="text-left px-3 py-2 rounded-lg border border-[var(--vc-border)] text-xs text-[var(--vc-ink)] hover:bg-[var(--vc-surface-subtle)] transition-colors"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2.5 text-sm text-[var(--vc-ink-muted)] py-2">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--vc-accent)]" />
                <span>{t.coach.thinking}</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2.5 pt-4 border-t border-[var(--vc-border)]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t.coach.inputPlaceholder}
            placeholder={t.coach.inputPlaceholder}
            className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[var(--vc-border)] bg-[var(--vc-bg)] text-sm text-[var(--vc-ink)] placeholder:text-[var(--vc-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--vc-accent)]/30"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="vc-btn-primary px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px] disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{t.coach.sendBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
