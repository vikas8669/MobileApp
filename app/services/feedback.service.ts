// ─────────────────────────────────────────────
// Feedback API service — raw fetch calls only.
// All caching/retry logic lives in TanStack hooks.
// ─────────────────────────────────────────────

import { buildApiUrl, API_ENDPOINTS } from "@/app/config/api.config";
import {
  AverageRating,
  FeedbackItem,
  SubmitFeedbackPayload,
} from "@/app/types/feedback.types";

const BASE = buildApiUrl(API_ENDPOINTS.FEEDBACK);

async function parseJson<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Request failed");
  return json.data as T;
}

/** GET /api/feedback/top — top 10 reviews sorted by rating */
export async function fetchTopFeedback(): Promise<FeedbackItem[]> {
  const res = await fetch(`${BASE}/top`, { headers: { Accept: "application/json" } });
  return parseJson<FeedbackItem[]>(res);
}

/** GET /api/feedback/average — { average, total } */
export async function fetchAverageRating(): Promise<AverageRating> {
  const res = await fetch(`${BASE}/average`, { headers: { Accept: "application/json" } });
  return parseJson<AverageRating>(res);
}

/** GET /api/feedback — all feedback, optionally filtered by type */
export async function fetchAllFeedback(type?: "feedback" | "suggestion"): Promise<FeedbackItem[]> {
  const url = type ? `${BASE}?type=${type}` : BASE;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  return parseJson<FeedbackItem[]>(res);
}

/** POST /api/feedback — submit new feedback */
export async function submitFeedback(payload: SubmitFeedbackPayload): Promise<FeedbackItem> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<FeedbackItem>(res);
}
