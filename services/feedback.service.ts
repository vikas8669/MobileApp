import { API_ENDPOINTS } from "@/config/api.config";
import { apiClient } from "@/utils/apiClient";
import {
  AverageRating,
  FeedbackItem,
  SubmitFeedbackPayload,
} from "@/types/feedback.types";

/** GET /api/feedback/top — top reviews */
export async function fetchTopFeedback(): Promise<FeedbackItem[]> {
  const res = await apiClient.get<FeedbackItem[]>(API_ENDPOINTS.FEEDBACK.TOP);
  if (!res.success) throw new Error(res.message || "Failed to fetch top feedback");
  return res.data || [];
}

/** GET /api/feedback/average — { average, total } */
export async function fetchAverageRating(): Promise<AverageRating> {
  const res = await apiClient.get<AverageRating>(API_ENDPOINTS.FEEDBACK.AVERAGE);
  if (!res.success) throw new Error(res.message || "Failed to fetch average rating");
  return res.data || { averageRating: 5, totalCount: 0 };
}

/** GET /api/feedback — all feedback, optionally filtered by type */
export async function fetchAllFeedback(type?: "feedback" | "suggestion"): Promise<FeedbackItem[]> {
  const endpoint = type ? `${API_ENDPOINTS.FEEDBACK.BASE}?type=${type}` : API_ENDPOINTS.FEEDBACK.BASE;
  const res = await apiClient.get<FeedbackItem[]>(endpoint);
  if (!res.success) throw new Error(res.message || "Failed to fetch feedback");
  return res.data || [];
}

/** POST /api/feedback — submit new feedback */
export async function submitFeedback(payload: SubmitFeedbackPayload): Promise<FeedbackItem> {
  const res = await apiClient.post<FeedbackItem>(API_ENDPOINTS.FEEDBACK.BASE, payload);
  if (!res.success) throw new Error(res.message || "Failed to submit feedback");
  return res.data || (payload as any);
}
