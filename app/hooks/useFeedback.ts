// ─────────────────────────────────────────────
// Feedback TanStack Query Hooks
// useTopFeedback | useAverageRating | useAllFeedback | useSubmitFeedback
// ─────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchTopFeedback,
  fetchAverageRating,
  fetchAllFeedback,
  submitFeedback,
} from "@/app/services/feedback.service";
import { SubmitFeedbackPayload } from "@/app/types/feedback.types";

// ── Query Keys (centralised for easy invalidation) ──
export const FEEDBACK_KEYS = {
  all: ["feedback"] as const,
  top: ["feedback", "top"] as const,
  average: ["feedback", "average"] as const,
  list: (type?: string) => ["feedback", "list", type ?? "all"] as const,
};

/** Top 10 highest-rated feedback — refreshes every 5 min */
export function useTopFeedback() {
  return useQuery({
    queryKey: FEEDBACK_KEYS.top,
    queryFn: fetchTopFeedback,
    staleTime: 1000 * 60 * 5,   // 5 min
    gcTime: 1000 * 60 * 10,     // 10 min
    retry: 2,
  });
}

/** Average rating + total count */
export function useAverageRating() {
  return useQuery({
    queryKey: FEEDBACK_KEYS.average,
    queryFn: fetchAverageRating,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: 2,
  });
}

/** All feedback, optionally filtered by type */
export function useAllFeedback(type?: "feedback" | "suggestion") {
  return useQuery({
    queryKey: FEEDBACK_KEYS.list(type),
    queryFn: () => fetchAllFeedback(type),
    staleTime: 1000 * 60 * 2,   // 2 min
    gcTime: 1000 * 60 * 8,
    retry: 2,
  });
}

/** Submit new feedback — invalidates all feedback caches on success */
export function useSubmitFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitFeedbackPayload) => submitFeedback(payload),
    onSuccess: () => {
      // Re-fetch top feedback, average, and list after new submission
      queryClient.invalidateQueries({ queryKey: FEEDBACK_KEYS.all });
    },
    retry: 1,
  });
}
