// ─────────────────────────────────────────────
// Feedback Types — shared across hooks and UI
// ─────────────────────────────────────────────

export interface FeedbackItem {
  _id: string;
  name: string;
  email?: string;
  rating: number;           // 1–5
  comment: string;
  type: "feedback" | "suggestion";
  isResolved: boolean;
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AverageRating {
  averageRating: number;  // backend returns this exact key
  totalCount: number;     // backend returns this exact key
  average?: number;
  total?: number;
}

export interface SubmitFeedbackPayload {
  name?: string;
  email?: string;
  rating: number;
  comment: string;
  type?: "feedback" | "suggestion";
  category?: string;
}
