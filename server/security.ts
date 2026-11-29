import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import { MAX_ROOM_MEDIA_BYTES, ROOM_MEDIA_TYPES } from "../src/lib/media.ts";

const MINUTE = 60_000;
const MAX_TRACKED_CLIENTS = 2_000;
const MAX_ACTIVE_AI_REQUESTS = 8;
const AI_REQUEST_TIMEOUT_MS = 32_000;
const MAX_AUDIO_BYTES = 6 * 1024 * 1024;
const ROOM_TYPES = ["bedroom", "living_room", "kitchen", "kids_room", "window_balcony"];
const PLAN_TYPES = ["daily_routine", "weekly_wellness", "commute_plan", "indoor_checklist", "budget_upgrade", "winter_preparedness"];
const AUDIO_MIME_TYPES = ["audio/webm", "audio/mp4"];

type AiRoute = "coach" | "plan" | "analyze-room" | "transcribe" | "voice" | "tts";

export const securityHeaders: RequestHandler = (_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(self), geolocation=(self)",
  });
  if (process.env.NODE_ENV === "production") {
    res.set("Content-Security-Policy", [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' blob: data:",
      "media-src 'self' blob: data:",
    ].join("; "));
  }
  next();
};

export function limitAiTraffic(): RequestHandler {
  const clients = new Map<string, { used: number; resetsAt: number }>();
  let activeRequests = 0;
  let nextCleanup = 0;

  return (req, res, next) => {
    const now = Date.now();
    if (now >= nextCleanup) {
      for (const [key, client] of clients) {
        if (client.resetsAt <= now) clients.delete(key);
      }
      nextCleanup = now + MINUTE;
    }

    const key = req.ip || "unknown";
    let client = clients.get(key);
    if (!client || client.resetsAt <= now) {
      if (!client && clients.size >= MAX_TRACKED_CLIENTS) {
        res.set("Retry-After", "60").status(503).json({ error: "AI service is busy. Please try again shortly." });
        return;
      }
      client = { used: 0, resetsAt: now + MINUTE };
      clients.set(key, client);
    }
    if (client.used >= 20) {
      res.set("Retry-After", String(Math.ceil((client.resetsAt - now) / 1000)))
        .status(429).json({ error: "Too many AI requests. Please try again shortly." });
      return;
    }
    if (activeRequests >= MAX_ACTIVE_AI_REQUESTS) {
      res.set("Retry-After", "5").status(503).json({ error: "AI service is busy. Please try again shortly." });
      return;
    }

    client.used += 1;
    activeRequests += 1;
    const clientDisconnected = new AbortController();
    res.locals.aiSignal = AbortSignal.any([clientDisconnected.signal, AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS)]);
    res.once("close", () => {
      clientDisconnected.abort();
      activeRequests -= 1;
    });
    next();
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length <= maxLength;
}

function isRequiredText(value: unknown, maxLength: number): boolean {
  return isText(value, maxLength) && value.trim().length > 0;
}

function isChoice(value: unknown, choices: string[]): boolean {
  return typeof value === "string" && choices.includes(value);
}

function isBase64(value: unknown, maxBytes: number): boolean {
  if (typeof value !== "string" || value.length === 0 || value.length % 4 !== 0) return false;
  const padding = value.endsWith("==") ? 2 : Number(value.endsWith("="));
  if (value.length / 4 * 3 - padding > maxBytes) return false;
  return !/[^A-Za-z0-9+/]/.test(value.slice(0, value.length - padding));
}

function isConversation(body: Record<string, unknown>): boolean {
  const { history, checklist } = body;
  return (history === undefined || (Array.isArray(history) && history.every(
    (item) => isRecord(item) && isChoice(item.role, ["user", "assistant"]) && isText(item.text, 8_000),
  ))) && (checklist === undefined || (Array.isArray(checklist) && checklist.every(
    (item) => isRecord(item) && isText(item.title, 1_000) && typeof item.completed === "boolean",
  )));
}

function isBoundedRecord(value: unknown, maxLength: number): boolean {
  if (!isRecord(value)) return false;
  try {
    return JSON.stringify(value).length <= maxLength;
  } catch {
    return false;
  }
}

function isValidRequest(body: unknown, route: AiRoute): boolean {
  if (!isRecord(body)) return false;
  const { language, profile, airQuality } = body;
  if (language !== undefined && !isChoice(language, ["en", "hi", "pa"])) return false;
  if (profile != null && !isBoundedRecord(profile, 8_000)) return false;
  if (airQuality != null && !isBoundedRecord(airQuality, 32_000)) return false;

  switch (route) {
    case "coach":
      return isRequiredText(body.question, 4_000) && isConversation(body);
    case "voice":
      return isRequiredText(body.transcript, 4_000) && isConversation(body);
    case "plan":
      return body.planType === undefined || isChoice(body.planType, PLAN_TYPES);
    case "analyze-room":
      return isChoice(body.mimeType, ROOM_MEDIA_TYPES) && isBase64(body.mediaBase64, MAX_ROOM_MEDIA_BYTES)
        && (body.roomType === undefined || isChoice(body.roomType, ROOM_TYPES))
        && (body.userNote === undefined || isText(body.userNote, 2_000));
    case "transcribe":
      return (body.mimeType === undefined || isChoice(body.mimeType, AUDIO_MIME_TYPES))
        && isBase64(body.audioBase64, MAX_AUDIO_BYTES);
    case "tts":
      return isRequiredText(body.text, 8_000)
        && (body.style === undefined || isChoice(body.style, ["calm", "data", "minimal", "playful", "wellness"]));
  }
}

export function validateAiRequest(route: AiRoute): RequestHandler[] {
  const limit = route === "analyze-room" ? "27mb" : route === "transcribe" ? "9mb" : "128kb";
  return [express.json({ limit, inflate: false }), (req, res, next) => {
    if (!req.is("application/json")) {
      res.status(415).json({ error: "Send the request as application/json." });
      return;
    }
    if (!isValidRequest(req.body, route)) {
      res.status(400).json({ error: "Check the request fields and upload format or size, then try again." });
      return;
    }
    next();
  }];
}

export const handleApiError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status = isRecord(error) ? error.status : undefined;
  if (status === 413) {
    res.status(413).json({ error: "Request is too large." });
    return;
  }
  if (status === 415) {
    res.status(415).json({ error: "Unsupported request encoding." });
    return;
  }
  if (status === 400) {
    res.status(400).json({ error: "Invalid JSON request." });
    return;
  }
  res.status(500).json({ error: "Could not complete the request right now." });
};
