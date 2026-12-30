import React, { memo, useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  Share,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";

import StarRating from "@/components/feedback/StarRating";
import FeedbackCard from "@/components/feedback/FeedbackCard";
import RatingSummaryBanner from "@/components/feedback/RatingSummaryBanner";
import {
  useAverageRating,
  useSubmitFeedback,
  useTopFeedback,
} from "@/hooks/useFeedback";
import {
  AverageRating,
  FeedbackItem,
  SubmitFeedbackPayload,
} from "@/types/feedback.types";

const PRINTPIX_WEB_URL = "https://printpix.vercel.app/";

const WebAppBannerCard = memo(function WebAppBannerCard() {
  const handleOpenBrowser = async () => {
    Haptics.selectionAsync();
    try {
      const canOpen = await Linking.canOpenURL(PRINTPIX_WEB_URL);
      if (canOpen) {
        await Linking.openURL(PRINTPIX_WEB_URL);
        return;
      }
    } catch {
      // Fall back to in-app browser below
    }
    try {
      await WebBrowser.openBrowserAsync(PRINTPIX_WEB_URL);
    } catch {
      Alert.alert("Unable to Open", `Please visit ${PRINTPIX_WEB_URL} in your browser.`);
    }
  };

  const handleShareLink = async () => {
    Haptics.selectionAsync();
    try {
      await Share.share({
        message: `Use PrintPix Web Studio in your browser: ${PRINTPIX_WEB_URL}`,
        url: PRINTPIX_WEB_URL,
      });
    } catch {
      // Ignore share cancellation
    }
  };

  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        marginBottom: 20,
        shadowColor: "#0f172a",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 13,
            backgroundColor: "#eff6ff",
            borderWidth: 1,
            borderColor: "#bfdbfe",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="globe-outline" size={21} color="#2563eb" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={{ color: "#0f172a", fontSize: 15, fontWeight: "800" }}>
              PrintPix Web App
            </Text>
            <View
              style={{
                backgroundColor: "#eff6ff",
                borderWidth: 1,
                borderColor: "#bfdbfe",
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: "#1d4ed8", fontSize: 9.5, fontWeight: "800", letterSpacing: 0.5 }}>
                BROWSER
              </Text>
            </View>
          </View>
          <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "500", marginTop: 2 }}>
            More comfortable on a larger screen? Open PrintPix directly in your browser.
          </Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleOpenBrowser}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#f8fafc",
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 9,
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7, flex: 1 }}>
          <Ionicons name="link-outline" size={15} color="#2563eb" />
          <Text
            style={{ color: "#1d4ed8", fontSize: 12.5, fontWeight: "700" }}
            numberOfLines={1}
          >
            {PRINTPIX_WEB_URL}
          </Text>
        </View>
        <Ionicons name="open-outline" size={15} color="#64748b" />
      </TouchableOpacity>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleOpenBrowser}
          style={{
            flex: 1,
            height: 42,
            borderRadius: 12,
            backgroundColor: "#2563eb",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
          }}
        >
          <Ionicons name="browsers-outline" size={16} color="#ffffff" />
          <Text style={{ color: "#ffffff", fontSize: 13.5, fontWeight: "700" }}>
            Open in Browser
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleShareLink}
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: "#f8fafc",
            borderWidth: 1,
            borderColor: "#e2e8f0",
            alignItems: "center",
            justifyContent: "center",
          }}
          accessibilityLabel="Share PrintPix Web App link"
        >
          <Ionicons name="share-social-outline" size={18} color="#334155" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

const labelStyle = {
  color: "#334155",
  fontSize: 12,
  fontWeight: "700" as const,
  marginBottom: 6,
};

const SubmitForm = memo(function SubmitForm({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [type, setType] = useState<"feedback" | "suggestion">("feedback");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { mutate, isPending, isError, error, reset } = useSubmitFeedback();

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
        setName("");
        setEmail("");
        setRating(0);
        setComment("");
        setType("feedback");
        reset();
        Alert.alert("Thank you!", "Your feedback was submitted successfully.");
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

  const getFieldStyle = (field: string) => ({
    backgroundColor: focusedField === field ? "#ffffff" : "#f8fafc",
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "500" as const,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: focusedField === field ? "#4f46e5" : "#e2e8f0",
    marginBottom: 14,
  });

  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 20,
        padding: 18,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        marginBottom: 24,
        shadowColor: "#0f172a",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            backgroundColor: "#eef2ff",
            borderWidth: 1,
            borderColor: "#c7d2fe",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Ionicons name="create-outline" size={18} color="#4f46e5" />
        </View>
        <View>
          <Text style={{ color: "#0f172a", fontSize: 16, fontWeight: "800" }}>
            Share Your Feedback
          </Text>
          <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "500", marginTop: 1 }}>
            Rate PrintPix or suggest new features
          </Text>
        </View>
      </View>

      {/* Type toggle */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
        {(["feedback", "suggestion"] as const).map((t) => {
          const active = type === t;
          return (
            <TouchableOpacity
              key={t}
              activeOpacity={0.85}
              onPress={() => {
                Haptics.selectionAsync();
                setType(t);
              }}
              style={{
                flex: 1,
                height: 42,
                borderRadius: 12,
                backgroundColor: active ? "#eef2ff" : "#f8fafc",
                borderWidth: active ? 1.5 : 1,
                borderColor: active ? "#4f46e5" : "#e2e8f0",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <Ionicons
                name={t === "feedback" ? "star" : "bulb-outline"}
                size={14}
                color={active ? "#4338ca" : "#64748b"}
              />
              <Text
                style={{
                  color: active ? "#4338ca" : "#475569",
                  fontSize: 13,
                  fontWeight: "700",
                }}
              >
                {t === "feedback" ? "Review" : "Suggestion"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Star rating */}
      <Text style={labelStyle}>Your Rating *</Text>
      <View
        style={{
          backgroundColor: "#f8fafc",
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 12,
          padding: 12,
          marginBottom: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <StarRating rating={rating} size={28} interactive onChange={setRating} />
        <Text
          style={{
            color: rating > 0 ? "#4338ca" : "#94a3b8",
            fontSize: 12,
            fontWeight: "700",
          }}
        >
          {rating > 0
            ? ["", "Poor", "Fair", "Good", "Great", "Excellent"][rating]
            : "Tap a star"}
        </Text>
      </View>

      {/* Name */}
      <Text style={labelStyle}>Your Name *</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        onFocus={() => setFocusedField("name")}
        onBlur={() => setFocusedField(null)}
        placeholder="e.g. Rahul Sharma"
        placeholderTextColor="#94a3b8"
        style={getFieldStyle("name")}
        maxLength={100}
        returnKeyType="next"
      />

      {/* Email */}
      <Text style={labelStyle}>Email (optional)</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        onFocus={() => setFocusedField("email")}
        onBlur={() => setFocusedField(null)}
        placeholder="you@example.com"
        placeholderTextColor="#94a3b8"
        keyboardType="email-address"
        autoCapitalize="none"
        style={getFieldStyle("email")}
        maxLength={200}
        returnKeyType="next"
      />

      {/* Comment */}
      <Text style={labelStyle}>Your Comment *</Text>
      <TextInput
        value={comment}
        onChangeText={setComment}
        onFocus={() => setFocusedField("comment")}
        onBlur={() => setFocusedField(null)}
        placeholder="Tell us about your experience..."
        placeholderTextColor="#94a3b8"
        multiline
        numberOfLines={4}
        style={[
          getFieldStyle("comment"),
          { height: 96, textAlignVertical: "top", paddingTop: 12, marginBottom: 6 },
        ]}
        maxLength={1000}
      />
      <Text
        style={{
          color: "#94a3b8",
          fontSize: 11,
          fontWeight: "600",
          textAlign: "right",
          marginBottom: 14,
        }}
      >
        {comment.length} / 1000
      </Text>

      {!canSubmit && (name.length > 0 || comment.length > 0 || rating > 0) ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 6 }}>
          <Ionicons name="information-circle-outline" size={15} color="#64748b" />
          <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "600" }}>
            Name, star rating, and comment are required
          </Text>
        </View>
      ) : null}

      {/* Submit */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handleSubmit}
        disabled={!canSubmit || isPending}
        style={{
          height: 50,
          borderRadius: 14,
          backgroundColor: canSubmit ? "#4f46e5" : "#e2e8f0",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {isPending ? (
          <ActivityIndicator color={canSubmit ? "#ffffff" : "#64748b"} />
        ) : (
          <>
            <Ionicons
              name="send-outline"
              size={16}
              color={canSubmit ? "#ffffff" : "#94a3b8"}
            />
            <Text
              style={{
                color: canSubmit ? "#ffffff" : "#94a3b8",
                fontSize: 14.5,
                fontWeight: "700",
              }}
            >
              Submit Feedback
            </Text>
          </>
        )}
      </TouchableOpacity>

      {isError ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10, gap: 6 }}>
          <Ionicons name="warning-outline" size={14} color="#dc2626" />
          <Text style={{ color: "#dc2626", fontSize: 12, fontWeight: "600", flex: 1 }}>
            {error instanceof Error ? error.message : "Submission failed. Try again."}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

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
      <View
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 20,
          height: 98,
          marginBottom: 18,
          borderWidth: 1,
          borderColor: "#e2e8f0",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color="#4f46e5" size="small" />
        <Text style={{ color: "#64748b", fontSize: 12, fontWeight: "600", marginTop: 8 }}>
          Loading ratings...
        </Text>
      </View>
    );
  }
  if (avgError || !avgData) {
    return (
      <View
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 16,
          padding: 14,
          marginBottom: 18,
          borderWidth: 1,
          borderColor: "#fecaca",
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Ionicons name="warning-outline" size={18} color="#dc2626" />
        <Text style={{ color: "#64748b", fontSize: 12.5, fontWeight: "600", flex: 1 }}>
          Could not load rating summary. Pull down to retry.
        </Text>
      </View>
    );
  }
  return <RatingSummaryBanner data={avgData} />;
});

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
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ color: "#0f172a", fontSize: 16, fontWeight: "800" }}>
          Top Reviews
        </Text>
        {count > 0 ? (
          <View
            style={{
              backgroundColor: "#eef2ff",
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 999,
            }}
          >
            <Text style={{ color: "#4338ca", fontSize: 11, fontWeight: "700" }}>
              {count}
            </Text>
          </View>
        ) : null}
      </View>

      <Pressable
        onPress={onRefresh}
        style={({ pressed }) => ({
          opacity: pressed ? 0.7 : 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
          backgroundColor: "#ffffff",
          paddingHorizontal: 11,
          paddingVertical: 6,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "#e2e8f0",
        })}
      >
        {isRefetching ? (
          <ActivityIndicator size="small" color="#4f46e5" />
        ) : (
          <Ionicons name="refresh-outline" size={15} color="#475569" />
        )}
        <Text style={{ color: "#334155", fontSize: 12, fontWeight: "700" }}>
          {isRefetching ? "Loading..." : "Refresh"}
        </Text>
      </Pressable>
    </View>
  );
});

const SkeletonCard = memo(function SkeletonCard() {
  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 18,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#e2e8f0",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "#f1f5f9",
            marginRight: 12,
          }}
        />
        <View>
          <View
            style={{
              width: 120,
              height: 12,
              borderRadius: 6,
              backgroundColor: "#f1f5f9",
              marginBottom: 6,
            }}
          />
          <View
            style={{
              width: 80,
              height: 10,
              borderRadius: 6,
              backgroundColor: "#f1f5f9",
            }}
          />
        </View>
      </View>
      <View
        style={{
          width: 90,
          height: 12,
          borderRadius: 6,
          backgroundColor: "#f1f5f9",
          marginBottom: 10,
        }}
      />
      <View
        style={{
          width: "100%",
          height: 10,
          borderRadius: 6,
          backgroundColor: "#f1f5f9",
          marginBottom: 6,
        }}
      />
      <View
        style={{
          width: "70%",
          height: 10,
          borderRadius: 6,
          backgroundColor: "#f1f5f9",
        }}
      />
    </View>
  );
});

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
    <View style={{ paddingTop: 6 }}>
      <View style={{ marginBottom: 18 }}>
        <Text style={{ color: "#0f172a", fontSize: 24, fontWeight: "800", letterSpacing: -0.4 }}>
          Reviews & Feedback
        </Text>
        <Text style={{ color: "#64748b", fontSize: 13, fontWeight: "500", marginTop: 2 }}>
          Real experiences and feature requests from PrintPix users
        </Text>
      </View>

      <RatingSectionHeader avgData={avgData} loadingAvg={loadingAvg} avgError={avgError} />

      <WebAppBannerCard />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <SubmitForm onSuccess={onFormSuccess} />
      </KeyboardAvoidingView>

      <ReviewsSectionHeader
        count={reviewCount}
        isRefetching={isRefetching}
        onRefresh={onRefresh}
      />
    </View>
  );
});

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

  const renderEmpty = () => {
    if (loadingReviews) {
      return (
        <View>
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      );
    }
    if (reviewsError) {
      return (
        <View
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 18,
            padding: 22,
            borderWidth: 1,
            borderColor: "#fecaca",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: "#fef2f2",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 10,
            }}
          >
            <Ionicons name="cloud-offline-outline" size={24} color="#dc2626" />
          </View>
          <Text style={{ color: "#0f172a", fontSize: 15, fontWeight: "800", marginBottom: 4 }}>
            Could Not Load Reviews
          </Text>
          <Text
            style={{
              color: "#64748b",
              fontSize: 12.5,
              textAlign: "center",
              lineHeight: 18,
              marginBottom: 14,
            }}
          >
            {reviewsErrorMsg instanceof Error
              ? reviewsErrorMsg.message
              : "Check your connection and try again."}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => refetch()}
            style={{
              backgroundColor: "#4f46e5",
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Ionicons name="refresh-outline" size={15} color="#ffffff" />
            <Text style={{ color: "#ffffff", fontSize: 13.5, fontWeight: "700" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 24 }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            backgroundColor: "#f1f5f9",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <Ionicons name="chatbubbles-outline" size={28} color="#94a3b8" />
        </View>
        <Text style={{ color: "#0f172a", fontSize: 16, fontWeight: "800" }}>
          No Reviews Yet
        </Text>
        <Text
          style={{
            color: "#64748b",
            fontSize: 12.5,
            marginTop: 5,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          Be the first to share your experience above.
        </Text>
      </View>
    );
  };

  const safeData: FeedbackItem[] =
    !loadingReviews && !reviewsError && topReviews ? topReviews : [];

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={safeData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={
          <ListHeader
            avgData={avgData}
            loadingAvg={loadingAvg}
            avgError={avgError}
            reviewCount={reviewCount}
            isRefetching={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            onFormSuccess={handleFormSuccess}
          />
        }
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48, paddingTop: 12 }}
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor="#4f46e5"
            colors={["#4f46e5"]}
          />
        }
      />
    </View>
  );
}
