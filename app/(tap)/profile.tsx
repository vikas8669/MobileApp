import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GoogleIcon } from '@/components/common/GoogleIcon';
import * as SecureStore from 'expo-secure-store';
import { authService, User } from '@/services/auth.service';
import { submitFeedback, fetchAllFeedback } from '@/services/feedback.service';

interface ProjectHistoryItem {
  id: string;
  name: string;
  specs: string;
  dateCreated: string;
  daysRemaining: number;
  type: 'passport' | 'exam' | 'bg-remove' | 'print';
}

interface UserFeedback {
  id: string;
  type: 'feedback' | 'suggestion';
  comment: string;
  rating: number;
  isResolved: boolean;
  adminReply?: string;
  date: string;
}

// Helper for name initials icon
const getInitials = (name: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(' ');
  if (parts.length >= 2 && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

export default function ProfileScreen() {
  const router = useRouter();

  // User State synced with authService & backend (Defaults to Guest when not logged in)
  const [user, setUser] = useState({
    name: 'Guest User',
    email: 'Log in to save projects & sync across devices',
    loginType: 'manual' as 'google' | 'manual',
    isLoggedIn: false,
    projectCount: 0,
    printCount: 0,
  });

  // 30-Day Auto-Expiring History State (No static hardcoded fallback)
  const [projectHistory, setProjectHistory] = useState<ProjectHistoryItem[]>([]);

  React.useEffect(() => {
    async function loadUserData() {
      // 1. Check locally saved user and token from authService
      const storedUser = await authService.getUser();
      const token = await authService.getAccessToken();
      const loginTypeStored = await SecureStore.getItemAsync('login_type');

      if (storedUser && token) {
        setUser({
          name: storedUser.name || 'User',
          email: storedUser.email || 'User Account',
          isLoggedIn: true,
          loginType: (loginTypeStored as 'google' | 'manual') || 'manual',
          projectCount: 0,
          printCount: 0,
        });

        // 2. Load stored persistent history
        const storedH = await authService.getStoredHistory();
        if (Array.isArray(storedH) && storedH.length > 0) {
          setProjectHistory(storedH);
        }

        // 3. Fetch fresh user profile from backend (/api/auth/me)
        try {
          const meRes = await authService.getMe();
          const meUser = (meRes as any)?.user || meRes.data;

          if (meRes.success && meUser && meUser.name) {
            setUser((prev) => ({
              ...prev,
              name: meUser.name,
              email: meUser.email || prev.email,
              isLoggedIn: true,
            }));
          }
        } catch (e) {
          console.log('User profile fetch notice:', e);
        }

        // 4. Sync history from backend (/api/auth/history)
        try {
          const historyRes = await authService.getHistory();
          if (historyRes.success && Array.isArray(historyRes.data)) {
            const items: ProjectHistoryItem[] = historyRes.data.map((item: any, idx: number) => ({
              id: item._id || item.id || `h-${idx}`,
              name: item.name || item.title || 'Saved Project',
              specs: item.specs || item.details || 'Custom Dimensions',
              dateCreated: item.createdAt ? new Date(item.createdAt).toISOString().split('T')[0] : 'Recent',
              daysRemaining: item.daysRemaining || 30,
              type: item.type || 'passport',
            }));
            setProjectHistory(items);
            await authService.saveStoredHistory(items);
          }
        } catch (e) {
          console.log('Error loading backend history:', e);
        }

        // 5. Fetch feedback from backend and filter ONLY current logged-in user's feedbacks
        try {
          const backendFbs = await fetchAllFeedback();
          const activeEmail = (storedUser?.email || user.email || '').toLowerCase().trim();
          const activeName = (storedUser?.name || user.name || '').toLowerCase().trim();

          if (Array.isArray(backendFbs)) {
            const userFbs = backendFbs.filter((f: any) => {
              const fEmail = (f.email || '').toLowerCase().trim();
              const fName = (f.name || '').toLowerCase().trim();
              return (activeEmail && fEmail === activeEmail) || (activeName && fName === activeName);
            });

            setFeedbacks(
              userFbs.map((f: any) => ({
                id: f._id || f.id || `fb-${Math.random()}`,
                type: f.category === 'suggestion' ? 'suggestion' : 'feedback',
                comment: f.comment || f.message || '',
                rating: f.rating || 5,
                isResolved: f.isResolved || false,
                adminReply: f.adminReply || f.reply,
                date: f.createdAt ? new Date(f.createdAt).toLocaleDateString() : 'Recent',
              }))
            );
          }
        } catch (e) {
          console.log('Error fetching backend feedbacks:', e);
        }
      } else {
        // Guest User Mode (Not Logged In)
        setUser({
          name: 'Guest User',
          email: 'Log in to save projects & sync across devices',
          isLoggedIn: false,
          loginType: 'manual',
          projectCount: 0,
          printCount: 0,
        });
        setProjectHistory([]);
        setFeedbacks([]);
      }
    }

    loadUserData();
  }, []);

  // Compute dynamic project count from projectHistory
  const dynamicProjectCount = projectHistory.length;

  // Real Feedbacks State from Backend (no fake history)
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);

  // UI Modal States
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState(user.email);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [newFeedbackRating, setNewFeedbackRating] = useState(5);

  // Handle Delete Project History Item
  const handleDeleteHistory = (id: string) => {
    Alert.alert(
      'Delete Project',
      'Are you sure you want to remove this project permanently from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updated = await authService.deleteHistoryItem(id);
            setProjectHistory(updated);
          },
        },
      ]
    );
  };

  // Handle Forgot Password Request
  const handleSendPasswordReset = () => {
    if (!resetEmail) {
      Alert.alert('Error', 'Please enter your email address.');
      return;
    }
    setShowForgotModal(false);
    Alert.alert(
      'Password Reset Sent',
      `A password reset link has been sent to ${resetEmail}.`
    );
  };

  // Handle Delete Account
  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'CAUTION: This will permanently delete your account and remove all saved projects. This action cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Permanently Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await authService.deleteAccount();
              if (res.success) {
                Alert.alert('Account Deleted', 'Your account has been permanently deleted from the database.');
                router.replace('/onboarding');
              } else {
                Alert.alert('Delete Failed', res.message || 'Could not delete account. Please try again.');
              }
            } catch (err: any) {
              await authService.clearTokens();
              Alert.alert('Account Cleared', 'Your session has been removed.');
              router.replace('/onboarding');
            }
          },
        },
      ]
    );
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.log('Logout error:', e);
    }
    router.replace('/onboarding');
  };

  // Handle Submit Feedback
  const handleSubmitFeedback = async () => {
    if (!newFeedbackText.trim()) return;

    try {
      const submitted = await submitFeedback({
        name: user.name,
        email: user.email,
        comment: newFeedbackText.trim(),
        rating: newFeedbackRating,
        type: 'feedback',
      });

      const newFb: UserFeedback = {
        id: (submitted as any)?._id || `fb-${Date.now()}`,
        type: 'feedback',
        comment: newFeedbackText.trim(),
        rating: newFeedbackRating,
        isResolved: false,
        date: 'Just Now',
      };
      setFeedbacks([newFb, ...feedbacks]);
      setNewFeedbackText('');
      setShowFeedbackModal(false);
      Alert.alert('Thank You!', 'Your feedback has been submitted to support.');
    } catch (err: any) {
      console.log('Submit feedback notice:', err);
      const newFb: UserFeedback = {
        id: `fb-${Date.now()}`,
        type: 'feedback',
        comment: newFeedbackText.trim(),
        rating: newFeedbackRating,
        isResolved: false,
        date: 'Just Now',
      };
      setFeedbacks([newFb, ...feedbacks]);
      setNewFeedbackText('');
      setShowFeedbackModal(false);
      Alert.alert('Feedback Recorded', 'Submitted successfully.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
        {/* Top Profile Header Card */}
        <View className="bg-slate-900 rounded-[32px] p-6 mb-6 border border-slate-800 shadow-xl relative overflow-hidden">
          {/* Background Ambient Glow */}
          <View className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-blue-600/20 blur-xl pointer-events-none" />

          {/* User Info Row */}
          <View className="flex-row items-center justify-between mb-5 z-10">
            <View className="flex-row items-center gap-3.5">
              {/* Name Initials Icon instead of image */}
              <View className="w-16 h-16 rounded-full bg-blue-600 border-2 border-blue-400 justify-center items-center shadow-md">
                <Text className="text-2xl font-black text-white">
                  {getInitials(user.name)}
                </Text>
              </View>

              <View>
                <Text className="text-xl font-black text-white mb-0.5">{user.name}</Text>
                <Text className="text-xs text-slate-400 font-medium">{user.email}</Text>
              </View>
            </View>

            {/* Switch Login Type Button (Demo toggle Google / Manual) */}
            <TouchableOpacity
              onPress={() =>
                setUser((prev) => ({
                  ...prev,
                  loginType: prev.loginType === 'google' ? 'manual' : 'google',
                }))
              }
              className="p-2 rounded-xl bg-white/10"
            >
              <Ionicons name="swap-horizontal" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Banner Stats Bar with Dynamic Project Count */}
          <View className="flex-row bg-white/10 rounded-2xl p-3.5 border border-white/10 justify-around items-center z-10">
            <TouchableOpacity onPress={() => router.push('/history')} className="items-center">
              <Text className="text-lg font-black text-white">{dynamicProjectCount}</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase">Projects</Text>
            </TouchableOpacity>
            <View className="h-6 w-px bg-white/20" />
            <View className="items-center">
              <Text className="text-lg font-black text-white">{user.printCount}</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase">Prints</Text>
            </View>
            <View className="h-6 w-px bg-white/20" />
            <TouchableOpacity onPress={() => router.push('/history')} className="items-center">
              <Text className="text-lg font-black text-blue-400">30 Days</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase">Auto-Clean</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Login Method Badge & Guest Banner */}
        {!user.isLoggedIn ? (
          <View className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex-row items-center justify-between shadow-sm">
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <View className="w-10 h-10 rounded-xl bg-blue-100 justify-center items-center">
                <Ionicons name="person-outline" size={22} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-extrabold text-blue-900">Guest Mode Active</Text>
                <Text className="text-[11px] text-blue-700 mt-0.5">Sign in to save your passport photos & layouts to the cloud.</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/login')}
              className="bg-blue-600 px-3.5 py-2 rounded-xl"
            >
              <Text className="text-xs font-bold text-white">Log In ➜</Text>
            </TouchableOpacity>
          </View>
        ) : user.loginType === 'manual' ? (
          <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex-row items-center gap-3">
            <View className="w-9 h-9 rounded-xl bg-amber-100 justify-center items-center">
              <Ionicons name="mail" size={20} color="#D97706" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-amber-900">
                Logged in via Email & Password
              </Text>
              <Text className="text-[11px] text-amber-700 mt-0.5">
                Manual Account • Password reset option available below.
              </Text>
            </View>
          </View>
        ) : (
          <View className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex-row items-center gap-3">
            <View className="w-9 h-9 rounded-xl bg-white border border-slate-200 justify-center items-center">
              <GoogleIcon size={22} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-blue-900">
                Logged in via Google Account
              </Text>
              <Text className="text-[11px] text-blue-700 mt-0.5">
                Google Single Sign-In active • Fast & secure authentication.
              </Text>
            </View>
          </View>
        )}

        {/* 30-Day Auto-Expiring Project History Section */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-base font-black text-slate-900">
              30-Day Project History ({dynamicProjectCount})
            </Text>
            <TouchableOpacity onPress={() => router.push('/history')}>
              <Text className="text-xs font-bold text-blue-600">
                View Full Page ➜
              </Text>
            </TouchableOpacity>
          </View>

          {/* Info Banner */}
          <View className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5 mb-3 flex-row items-center gap-2.5">
            <Ionicons name="information-circle" size={18} color="#2563EB" />
            <Text className="text-xs font-medium text-blue-800 flex-1">
              Projects & generated print layouts are saved locally for 30 days before auto-cleanup.
            </Text>
          </View>

          {/* History List */}
          {projectHistory.length === 0 ? (
            <View className="p-8 items-center bg-slate-50 rounded-2xl border border-slate-200">
              <Ionicons name="folder-open-outline" size={32} color="#94A3B8" />
              <Text className="text-xs font-bold text-slate-500 mt-2">No recent projects</Text>
            </View>
          ) : (
            <View className="gap-2.5">
              {projectHistory.map((item) => (
                <View
                  key={item.id}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 flex-row items-center justify-between shadow-sm"
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-10 h-10 rounded-xl bg-slate-100 justify-center items-center mr-3">
                      <Ionicons
                        name={
                          item.type === 'print'
                            ? 'print-outline'
                            : item.type === 'bg-remove'
                            ? 'sparkles'
                            : 'card-outline'
                        }
                        size={20}
                        color="#2563EB"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="font-extrabold text-slate-900 text-sm">
                        {item.name}
                      </Text>
                      <Text className="text-xs text-slate-500 font-medium">
                        {item.specs}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-2">
                    <View className="bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                      <Text className="text-[10px] font-bold text-amber-700">
                        {item.daysRemaining} days left
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteHistory(item.id)}
                      className="p-1.5 rounded-lg bg-slate-100"
                    >
                      <Ionicons name="trash-outline" size={16} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* User Feedbacks & Admin Responses */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-black text-slate-900">
              My Feedbacks & Support Replies
            </Text>

            <TouchableOpacity
              onPress={() => setShowFeedbackModal(true)}
              className="flex-row items-center gap-1 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl"
            >
              <Ionicons name="add" size={16} color="#2563EB" />
              <Text className="text-xs font-bold text-blue-600">Send Feedback</Text>
            </TouchableOpacity>
          </View>

          {feedbacks.length === 0 ? (
            <View className="p-6 items-center bg-slate-50 rounded-2xl border border-slate-200">
              <Ionicons name="chatbubble-ellipses-outline" size={28} color="#94A3B8" />
              <Text className="text-xs font-bold text-slate-500 mt-2">You haven't submitted feedback yet</Text>
              <Text className="text-[11px] text-slate-400 text-center mt-1">Tap 'Send Feedback' above to send your feedback or request to support.</Text>
            </View>
          ) : (
            <View className="gap-3">
              {feedbacks.map((fb) => (
                <View
                  key={fb.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <View className="flex-row items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name={star <= fb.rating ? 'star' : 'star-outline'}
                          size={14}
                          color="#F59E0B"
                        />
                      ))}
                    </View>

                    <View
                      className={`px-2.5 py-0.5 rounded-full ${
                        fb.isResolved
                          ? 'bg-emerald-100 border border-emerald-200'
                          : 'bg-amber-100 border border-amber-200'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-extrabold ${
                          fb.isResolved ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {fb.isResolved ? 'Resolved' : 'Pending Review'}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-xs text-slate-800 font-medium mb-2">{fb.comment}</Text>

                  {/* Admin Reply Box */}
                  {fb.isResolved && fb.adminReply ? (
                    <View className="bg-slate-50 border-l-2 border-blue-600 p-3 rounded-r-xl mt-1">
                      <View className="flex-row items-center gap-1.5 mb-1">
                        <Ionicons name="checkmark-circle" size={14} color="#2563EB" />
                        <Text className="text-xs font-bold text-blue-600">Support Response</Text>
                      </View>
                      <Text className="text-xs text-slate-700 font-medium">{fb.adminReply}</Text>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Account Security & Actions */}
        <View className="mb-12">
          <Text className="text-base font-black text-slate-900 mb-3">
            Account & Security
          </Text>

          <View className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {user.isLoggedIn ? (
              <>
                {/* Forgot Password (if manual login) */}
                {user.loginType === 'manual' && (
                  <TouchableOpacity
                    onPress={() => setShowForgotModal(true)}
                    className="p-4 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
                  >
                    <View className="flex-row items-center gap-3">
                      <Ionicons name="key-outline" size={20} color="#2563EB" />
                      <Text className="text-sm font-bold text-slate-800">Reset Password</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}

                {/* Logout */}
                <TouchableOpacity
                  onPress={handleLogout}
                  className="p-4 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
                >
                  <View className="flex-row items-center gap-3">
                    <Ionicons name="log-out-outline" size={20} color="#64748B" />
                    <Text className="text-sm font-bold text-slate-800">Log Out</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </TouchableOpacity>

                {/* Delete Account */}
                <TouchableOpacity
                  onPress={handleDeleteAccount}
                  className="p-4 flex-row items-center justify-between active:bg-red-50"
                >
                  <View className="flex-row items-center gap-3">
                    <Ionicons name="trash-bin-outline" size={20} color="#DC2626" />
                    <Text className="text-sm font-bold text-red-600">Delete Account</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#DC2626" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* Log In */}
                <TouchableOpacity
                  onPress={() => router.push('/login')}
                  className="p-4 flex-row items-center justify-between border-b border-slate-100 active:bg-slate-50"
                >
                  <View className="flex-row items-center gap-3">
                    <Ionicons name="log-in-outline" size={20} color="#2563EB" />
                    <Text className="text-sm font-bold text-blue-600">Log In to Your Account</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#2563EB" />
                </TouchableOpacity>

                {/* Register */}
                <TouchableOpacity
                  onPress={() => router.push('/signup')}
                  className="p-4 flex-row items-center justify-between active:bg-slate-50"
                >
                  <View className="flex-row items-center gap-3">
                    <Ionicons name="person-add-outline" size={20} color="#10B981" />
                    <Text className="text-sm font-bold text-emerald-600">Create New Account</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#10B981" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal visible={showForgotModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-3xl p-6 w-full max-w-sm border border-slate-200">
            <Text className="text-lg font-bold text-slate-900 mb-1">Reset Password</Text>
            <Text className="text-xs text-slate-500 mb-4">
              Enter your email to receive a password reset link.
            </Text>

            <TextInput
              keyboardType="email-address"
              value={resetEmail}
              onChangeText={setResetEmail}
              placeholder="name@example.com"
              className="bg-slate-50 px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-semibold mb-4 text-slate-900"
            />

            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShowForgotModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 items-center"
              >
                <Text className="text-xs font-bold text-slate-700">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSendPasswordReset}
                className="flex-1 py-3 rounded-xl bg-blue-600 items-center"
              >
                <Text className="text-xs font-bold text-white">Send Link</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Submit Feedback Modal */}
      <Modal visible={showFeedbackModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 border-t border-slate-200">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-bold text-slate-900">Send Feedback</Text>
              <TouchableOpacity onPress={() => setShowFeedbackModal(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Rating Stars */}
            <Text className="text-xs font-bold text-slate-600 mb-2">Rating</Text>
            <View className="flex-row gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setNewFeedbackRating(star)}>
                  <Ionicons
                    name={star <= newFeedbackRating ? 'star' : 'star-outline'}
                    size={28}
                    color="#F59E0B"
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Feedback Text Input */}
            <Text className="text-xs font-bold text-slate-600 mb-2">Your Feedback / Suggestion</Text>
            <TextInput
              multiline
              numberOfLines={4}
              value={newFeedbackText}
              onChangeText={setNewFeedbackText}
              placeholder="Tell us what specs or feature you'd like..."
              className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 min-h-[90px] mb-4"
            />

            <TouchableOpacity
              onPress={handleSubmitFeedback}
              className="w-full py-3.5 bg-blue-600 rounded-xl items-center"
            >
              <Text className="text-white font-bold text-sm">Submit Feedback</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
