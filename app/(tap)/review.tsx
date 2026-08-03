import React, { memo, useState, useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import StarRating from "@/app/components/feedback/StarRating";
import FeedbackCard from "@/app/components/feedback/FeedbackCard";
import RatingSummaryBanner from "@/app/components/feedback/RatingSummaryBanner";
import {
  useTopFeedback,
  useAverageRating,
  useSubmitFeedback,
} from "@/app/hooks/useFeedback";
import { AverageRating, FeedbackItem, SubmitFeedbackPayload } from "@/app/types/feedback.types";

// ─── shared styles ────────────────────────────────────────────────────────────
const inputStyle = {
  backgroundColor: "#f9fafb",
  color: "#111" as const,
  fontSize: 14,
  fontWeight: "500" as const,
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 13,
  borderWidth: 1,
  borderColor: "#e5e7eb",
  marginBottom: 16,
};
const labelStyle = {
  color: "#6b7280",
  fontSize: 11,
  fontWeight: "700" as const,
  letterSpacing: 0.8,
  textTransform: "uppercase" as const,
  marginBottom: 8,
};

// ─────────────────────────────────────────────────────────────────────────────
// SubmitForm — isolated from all fetch state so it NEVER remounts on data load
// ─────────────────────────────────────────────────────────────────────────────
const SubmitForm = memo(function SubmitForm({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [rating,  setRating]  = useState(0);
  const [comment, setComment] = useState("");
  const [type,    setType]    = useState<"feedback" | "suggestion">("feedback");

  const { mutate, isPending, isError, error, reset } = useSubmitFeedback();

  // canSubmit is a simple boolean — no memo needed, just inline
  const canSubmit =
    name.trim().length > 0 && rating > 0 && comment.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit || isPending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const payload: SubmitFeedbackPayload = {
      name: name.trim(),
      email: email.trim() || undefined,
      rating,
      comment: comment.trim(),
      type,
    };

    mutate(payload, {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setName(""); setEmail(""); setRating(0); setComment(""); setType("feedback");
        reset();
        Alert.alert("Thank you! 🎉", "Your feedback was submitted successfully.");
        onSuccess();
      },
      onError: (err) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert(
          "Submission Failed",
          err instanceof Error ? err.message : "Check your connection and try again."
        );
      },
    });
  };

  return (
    <View style={{
      backgroundColor: "#fff", borderRadius: 22, padding: 22,
      borderWidth: 1, borderColor: "#e5e7eb", marginBottom: 28,
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
    }}>

      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "#111", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
          <Ionicons name="create-outline" size={20} color="#fff" />
        </View>
        <View>
          <Text style={{ color: "#111", fontSize: 17, fontWeight: "900" }}>Share Your Feedback</Text>
          <Text style={{ color: "#9ca3af", fontSize: 12, fontWeight: "600", marginTop: 1 }}>Tell us what you think</Text>
        </View>
      </View>

      {/* Type toggle */}
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
        {(["feedback", "suggestion"] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => { Haptics.selectionAsync(); setType(t); }}
            style={({ pressed }) => ({
              flex: 1, paddingVertical: 12, borderRadius: 12,
              backgroundColor: type === t ? "#111" : "#f9fafb",
              borderWidth: 1, borderColor: type === t ? "#111" : "#e5e7eb",
              alignItems: "center", opacity: pressed ? 0.82 : 1,
            })}
          >
            <Text style={{ color: type === t ? "#fff" : "#6b7280", fontSize: 13, fontWeight: "800" }}>
              {t === "feedback" ? "⭐  Review" : "💡  Suggestion"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Star rating */}
      <Text style={labelStyle}>Your Rating *</Text>
      <View style={{ marginBottom: 20 }}>
        <StarRating rating={rating} size={38} interactive onChange={setRating} />
        <Text style={{ color: "#374151", fontSize: 13, fontWeight: "700", marginTop: 8, minHeight: 20 }}>
          {rating > 0
            ? ["", "Poor 😞", "Fair 😐", "Good 🙂", "Great 😊", "Excellent 🤩"][rating]
            : <Text style={{ color: "#c0c0c0" }}>Tap a star to rate</Text>}
        </Text>
      </View>

      {/* Name */}
      <Text style={labelStyle}>Your Name *</Text>
      <TextInput
        value={name} onChangeText={setName}
        placeholder="e.g. Rahul Sharma"
        placeholderTextColor="#c0c0c0"
        style={inputStyle} maxLength={100} returnKeyType="next"
      />

      {/* Email */}
      <Text style={labelStyle}>Email (optional)</Text>
      <TextInput
        value={email} onChangeText={setEmail}
        placeholder="you@example.com"
        placeholderTextColor="#c0c0c0"
        keyboardType="email-address" autoCapitalize="none"
        style={inputStyle} maxLength={200} returnKeyType="next"
      />

      {/* Comment */}
      <Text style={labelStyle}>Your Comment *</Text>
      <TextInput
        value={comment} onChangeText={setComment}
        placeholder="Tell us about your experience..."
        placeholderTextColor="#c0c0c0"
        multiline numberOfLines={4}
        style={[inputStyle, { height: 100, textAlignVertical: "top", paddingTop: 12 }]}
        maxLength={1000}
      />
      <Text style={{ color: "#d1d5db", fontSize: 11, fontWeight: "600", marginTop: -10, marginBottom: 18 }}>
        {comment.length} / 1000
      </Text>

      {/* Hint if partially filled but not valid */}
      {!canSubmit && (name.length > 0 || comment.length > 0 || rating > 0) && (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 6 }}>
          <Ionicons name="information-circle-outline" size={15} color="#9ca3af" />
          <Text style={{ color: "#9ca3af", fontSize: 12, fontWeight: "600" }}>
            Name, a star rating, and comment are all required
          </Text>
        </View>
      )}

      {/* Submit */}
      <Pressable
        onPress={handleSubmit}
        disabled={isPending}
        style={({ pressed }) => ({
          height: 54, borderRadius: 16,
          backgroundColor: canSubmit ? "#111" : "#f3f4f6",
          flexDirection: "row", alignItems: "center", justifyContent: "center",
          borderWidth: 1, borderColor: canSubmit ? "#111" : "#e5e7eb",
          opacity: pressed ? 0.85 : 1,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: canSubmit ? 0.14 : 0,
          shadowRadius: 10,
          elevation: canSubmit ? 5 : 0,
        })}
      >
        {isPending ? (
          <ActivityIndicator color={canSubmit ? "#fff" : "#9ca3af"} />
        ) : (
          <>
            <Ionicons name="send-outline" size={17} color={canSubmit ? "#fff" : "#c0c0c0"} />
            <Text style={{ color: canSubmit ? "#fff" : "#c0c0c0", fontSize: 15, fontWeight: "900", marginLeft: 8 }}>
              Submit Feedback
            </Text>
          </>
        )}
      </Pressable>

      {isError && (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10, gap: 6 }}>
          <Ionicons name="warning-outline" size={14} color="#ef4444" />
          <Text style={{ color: "#ef4444", fontSize: 12, fontWeight: "600", flex: 1 }}>
            {error instanceof Error ? error.message : "Submission failed. Try again."}
          </Text>
        </View>
      )}
    </View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// RatingSectionHeader — stable, receives data as props
// ─────────────────────────────────────────────────────────────────────────────
const RatingSectionHeader = memo(function RatingSectionHeader({
  avgData,
  loadingAvg,
  avgError,
}: {
  avgData?: AverageRating;
  loadingAvg: boolean;
  avgError: boolean;
}) {
  if (loadingAvg) {
    return (
      <View style={{ backgroundColor: "#fff", borderRadius: 20, height: 100, marginBottom: 20, borderWidth: 1, borderColor: "#e5e7eb", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color="#111" size="small" />
        <Text style={{ color: "#9ca3af", fontSize: 12, fontWeight: "600", marginTop: 8 }}>Loading ratings...</Text>
      </View>
    );
  }
  if (avgError || !avgData) {
    return (
      <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: "#fecaca", flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Ionicons name="warning-outline" size={18} color="#ef4444" />
        <Text style={{ color: "#6b7280", fontSize: 13, fontWeight: "600", flex: 1 }}>
          Could not load rating stats. Make sure the backend is running.
        </Text>
      </View>
    );
  }
  return <RatingSummaryBanner data={avgData} />;
});

// ─────────────────────────────────────────────────────────────────────────────
// ReviewsSection — the "Top Reviews" header row (stable)
// ─────────────────────────────────────────────────────────────────────────────
const ReviewsSectionHeader = memo(function ReviewsSectionHeader({
  count,
  isRefetching,
  onRefresh,
}: {
  count: number;
  isRefetching: boolean;
  onRefresh: () => void;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <View>
        <Text style={{ color: "#111", fontSize: 17, fontWeight: "900" }}>
          Top Reviews{count > 0 ? <Text style={{ color: "#9ca3af", fontSize: 14, fontWeight: "600" }}> ({count})</Text> : ""}
        </Text>
      </View>
      <Pressable
        onPress={onRefresh}
        style={({ pressed }) => ({
          opacity: pressed ? 0.6 : 1,
          flexDirection: "row", alignItems: "center", gap: 5,
          backgroundColor: "#f3f4f6", paddingHorizontal: 12, paddingVertical: 7,
          borderRadius: 10, borderWidth: 1, borderColor: "#e5e7eb",
        })}
      >
        {isRefetching
          ? <ActivityIndicator size="small" color="#374151" />
          : <Ionicons name="refresh-outline" size={16} color="#374151" />
        }
        <Text style={{ color: "#374151", fontSize: 12, fontWeight: "700" }}>
          {isRefetching ? "Loading..." : "Refresh"}
        </Text>
      </Pressable>
    </View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton loader
// ─────────────────────────────────────────────────────────────────────────────
const SkeletonCard = memo(function SkeletonCard() {
  return (
    <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: "#e5e7eb" }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 999, backgroundColor: "#f3f4f6", marginRight: 12 }} />
        <View>
          <View style={{ width: 120, height: 13, borderRadius: 8, backgroundColor: "#f3f4f6", marginBottom: 6 }} />
          <View style={{ width: 80, height: 10, borderRadius: 8, backgroundColor: "#f3f4f6" }} />
        </View>
      </View>
      <View style={{ width: 90, height: 14, borderRadius: 8, backgroundColor: "#f3f4f6", marginBottom: 10 }} />
      <View style={{ width: "100%", height: 11, borderRadius: 8, backgroundColor: "#f3f4f6", marginBottom: 6 }} />
      <View style={{ width: "72%", height: 11, borderRadius: 8, backgroundColor: "#f3f4f6" }} />
    </View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// The stable ListHeader COMPONENT (not JSX from useMemo)
// Passing everything as props keeps SubmitForm from remounting
// ─────────────────────────────────────────────────────────────────────────────
const ListHeader = memo(function ListHeader({
  avgData,
  loadingAvg,
  avgError,
  reviewCount,
  isRefetching,
  onRefresh,
  onFormSuccess,
}: {
  avgData?: AverageRating;
  loadingAvg: boolean;
  avgError: boolean;
  reviewCount: number;
  isRefetching: boolean;
  onRefresh: () => void;
  onFormSuccess: () => void;
}) {
  return (
    <View style={{ paddingTop: 8 }}>
      {/* Page heading */}
      <View style={{ marginBottom: 22 }}>
        <Text style={{ color: "#111", fontSize: 28, fontWeight: "900" }}>Reviews</Text>
        <Text style={{ color: "#9ca3af", fontSize: 13, fontWeight: "600", marginTop: 3 }}>
          Real feedback from PrintPix users
        </Text>
      </View>

      {/* Rating summary */}
      <RatingSectionHeader avgData={avgData} loadingAvg={loadingAvg} avgError={avgError} />

      {/* Submit form — ALWAYS rendered here, never toggled */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <SubmitForm onSuccess={onFormSuccess} />
      </KeyboardAvoidingView>

      {/* Reviews section heading + refresh */}
      <ReviewsSectionHeader count={reviewCount} isRefetching={isRefetching} onRefresh={onRefresh} />
    </View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Main Review Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function ReviewScreen() {
  const {
    data: topReviews,
    isLoading: loadingReviews,
    isError: reviewsError,
    error: reviewsErrorMsg,
    refetch,
    isRefetching,
  } = useTopFeedback();

  const {
    data: avgData,
    isLoading: loadingAvg,
    isError: avgError,
  } = useAverageRating();

  const handleFormSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: FeedbackItem }) => <FeedbackCard item={item} />,
    []
  );
  const keyExtractor = useCallback((item: FeedbackItem) => item._id, []);

  const reviewCount = topReviews?.length ?? 0;

  // Render list body
  const renderEmpty = () => {
    if (loadingReviews) {
      return (
        <View>
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </View>
      );
    }
    if (reviewsError) {
      return (
        <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 24, borderWidth: 1, borderColor: "#fecaca", alignItems: "center", marginBottom: 12 }}>
          <View style={{ width: 56, height: 56, borderRadius: 999, backgroundColor: "#fef2f2", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <Ionicons name="cloud-offline-outline" size={28} color="#ef4444" />
          </View>
          <Text style={{ color: "#111", fontSize: 15, fontWeight: "800", marginBottom: 6 }}>
            Failed to Load Reviews
          </Text>
          <Text style={{ color: "#9ca3af", fontSize: 13, textAlign: "center", lineHeight: 20, marginBottom: 16 }}>
            {reviewsErrorMsg instanceof Error
              ? reviewsErrorMsg.message
              : "Cannot reach the server. Make sure backend is running on port 5000."}
          </Text>
          <Pressable
            onPress={() => refetch()}
            style={({ pressed }) => ({
              backgroundColor: "#111", paddingHorizontal: 24, paddingVertical: 11,
              borderRadius: 12, opacity: pressed ? 0.85 : 1,
              flexDirection: "row", alignItems: "center", gap: 8,
            })}
          >
            <Ionicons name="refresh-outline" size={16} color="#fff" />
            <Text style={{ color: "#fff", fontSize: 14, fontWeight: "800" }}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={{ alignItems: "center", paddingVertical: 48, paddingHorizontal: 24 }}>
        <View style={{ width: 80, height: 80, borderRadius: 999, backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Ionicons name="chatbubbles-outline" size={36} color="#9ca3af" />
        </View>
        <Text style={{ color: "#111", fontSize: 17, fontWeight: "800" }}>No Reviews Yet</Text>
        <Text style={{ color: "#9ca3af", fontSize: 13, marginTop: 6, textAlign: "center", lineHeight: 20 }}>
          Be the first to share your experience above!
        </Text>
      </View>
    );
  };

  const safeData: FeedbackItem[] =
    !loadingReviews && !reviewsError && topReviews ? topReviews : [];

  return (
    <View style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <FlatList
        data={safeData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        // Pass ListHeader as a component reference, not inline JSX
        ListHeaderComponent={
          <ListHeader
            avgData={avgData}
            loadingAvg={loadingAvg}
            avgError={avgError}
            reviewCount={reviewCount}
            isRefetching={isRefetching}
            onRefresh={refetch}
            onFormSuccess={handleFormSuccess}
          />
        }
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 60, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor="#111"
            colors={["#111"]}
          />
        }
      />
    </View>
  );
}
