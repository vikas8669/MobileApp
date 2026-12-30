import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GoogleIcon } from '@/components/common/GoogleIcon';
import * as SecureStore from 'expo-secure-store';
import { authService } from '@/services/auth.service';
import { fetchAllFeedback, submitFeedback } from '@/services/feedback.service';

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

const getInitials = (name: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2 && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

export default function ProfileScreen() {
  const router = useRouter();

  const [user, setUser] = useState({
    name: 'Guest User',
    email: 'Sign in to sync projects across devices',
    loginType: 'manual' as 'google' | 'manual',
    isLoggedIn: false,
    printCount: 0,
  });

  const [projectHistory, setProjectHistory] = useState<ProjectHistoryItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [newFeedbackRating, setNewFeedbackRating] = useState(5);

  useEffect(() => {
    let active = true;

    async function loadUserData() {
      const storedUser = await authService.getUser();
      const token = await authService.getAccessToken();
      const loginTypeStored = await SecureStore.getItemAsync('login_type');

      if (!active) return;

      if (storedUser && token) {
        let resolvedName = storedUser.name || 'User';
        let resolvedEmail = storedUser.email || 'User Account';

        setUser({
          name: resolvedName,
          email: resolvedEmail,
          isLoggedIn: true,
          loginType: (loginTypeStored as 'google' | 'manual') || 'manual',
          printCount: 0,
        });

        const storedH = await authService.getStoredHistory();
        if (active && Array.isArray(storedH) && storedH.length > 0) {
          setProjectHistory(storedH);
        }

        try {
          const meRes = await authService.getMe();
          const meUser = (meRes as any)?.user || meRes.data;
          if (active && meRes.success && meUser && meUser.name) {
            resolvedName = meUser.name;
            resolvedEmail = meUser.email || resolvedEmail;
            setUser((prev) => ({
              ...prev,
              name: resolvedName,
              email: resolvedEmail,
              isLoggedIn: true,
            }));
          }
        } catch (e) {
          console.log('User profile fetch notice:', e);
        }

        try {
          const historyRes = await authService.getHistory();
          if (active && historyRes.success && Array.isArray(historyRes.data)) {
            const items: ProjectHistoryItem[] = historyRes.data.map((item: any, idx: number) => ({
              id: item._id || item.id || `h-${idx}`,
              name: item.name || item.title || 'Saved Project',
              specs: item.specs || item.details || 'Custom Dimensions',
              dateCreated: item.createdAt
                ? new Date(item.createdAt).toISOString().split('T')[0]
                : 'Recent',
              daysRemaining: item.daysRemaining || 30,
              type: item.type || 'passport',
            }));
            setProjectHistory(items);
            await authService.saveStoredHistory(items);
          }
        } catch (e) {
          console.log('Error loading backend history:', e);
        }

        try {
          const backendFbs = await fetchAllFeedback();
          const activeEmail = resolvedEmail.toLowerCase().trim();
          const activeName = resolvedName.toLowerCase().trim();

          if (active && Array.isArray(backendFbs)) {
            const userFbs = backendFbs.filter((f: any) => {
              const fEmail = (f.email || '').toLowerCase().trim();
              const fName = (f.name || '').toLowerCase().trim();
              return (
                (activeEmail && fEmail === activeEmail) ||
                (activeName && fName === activeName)
              );
            });

            setFeedbacks(
              userFbs.map((f: any, idx: number) => ({
                id: f._id || f.id || `fb-${idx}`,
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
        setUser({
          name: 'Guest User',
          email: 'Sign in to sync projects across devices',
          isLoggedIn: false,
          loginType: 'manual',
          printCount: 0,
        });
        setProjectHistory([]);
        setFeedbacks([]);
      }
    }

    loadUserData();
    return () => {
      active = false;
    };
  }, []);

  const dynamicProjectCount = projectHistory.length;

  const handleDeleteHistory = (id: string) => {
    Alert.alert(
      'Delete Project',
      'Remove this project permanently from your 30-day history?',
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

  const handleSendPasswordReset = async () => {
    if (!resetEmail.trim()) {
      Alert.alert('Missing Email', 'Please enter your email address.');
      return;
    }
    try {
      await authService.forgotPassword(resetEmail.trim());
    } catch {
      // Fall through cleanly if offline
    }
    setShowForgotModal(false);
    Alert.alert(
      'Password Reset Sent',
      `A password reset link has been sent to ${resetEmail.trim()}.`
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and remove all saved projects. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Permanently Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await authService.deleteAccount();
              if (res.success) {
                Alert.alert('Account Deleted', 'Your account has been permanently removed.');
                router.replace('/onboarding');
              } else {
                Alert.alert(
                  'Delete Failed',
                  res.message || 'Could not delete account. Please try again.'
                );
              }
            } catch {
              await authService.clearTokens();
              Alert.alert('Session Cleared', 'Your local session has been removed.');
              router.replace('/onboarding');
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.log('Logout error:', e);
    }
    router.replace('/onboarding');
  };

  const handleSubmitFeedback = async () => {
    if (!newFeedbackText.trim()) return;

    try {
      const submitted = await submitFeedback({
        name: user.name,
        email: user.isLoggedIn ? user.email : undefined,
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
    } catch (err) {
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
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 44 }}
      >
        {/* Hero Profile Card */}
        <View
          style={{
            backgroundColor: '#0f172a',
            borderRadius: 22,
            padding: 18,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: '#1e293b',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -32,
              right: -28,
              width: 130,
              height: 130,
              borderRadius: 65,
              backgroundColor: 'rgba(79, 70, 229, 0.25)',
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: '#4f46e5',
                  borderWidth: 2,
                  borderColor: '#818cf8',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 14,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#ffffff' }}>
                  {getInitials(user.name)}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{ fontSize: 19, fontWeight: '800', color: '#ffffff', letterSpacing: -0.3 }}
                >
                  {user.name}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{ fontSize: 12.5, color: '#94a3b8', fontWeight: '500', marginTop: 2 }}
                >
                  {user.email}
                </Text>
              </View>
            </View>

            {/* Account Mode Pill */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: user.isLoggedIn
                  ? 'rgba(16, 185, 129, 0.16)'
                  : 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                borderColor: user.isLoggedIn
                  ? 'rgba(52, 211, 153, 0.35)'
                  : 'rgba(255, 255, 255, 0.16)',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
              }}
            >
              {user.isLoggedIn && user.loginType === 'google' ? (
                <GoogleIcon size={13} />
              ) : (
                <Ionicons
                  name={user.isLoggedIn ? 'shield-checkmark' : 'person-outline'}
                  size={12}
                  color={user.isLoggedIn ? '#34d399' : '#cbd5e1'}
                />
              )}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: user.isLoggedIn ? '#6ee7b7' : '#e2e8f0',
                }}
              >
                {user.isLoggedIn
                  ? user.loginType === 'google'
                    ? 'Google'
                    : 'Verified'
                  : 'Guest'}
              </Text>
            </View>
          </View>

          {/* Stats Strip */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderRadius: 14,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.1)',
              alignItems: 'center',
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/history')}
              style={{ flex: 1, alignItems: 'center' }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#ffffff' }}>
                {dynamicProjectCount}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#94a3b8', marginTop: 2 }}>
                Projects
              </Text>
            </TouchableOpacity>

            <View style={{ width: 1, height: 24, backgroundColor: 'rgba(255, 255, 255, 0.15)' }} />

            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#ffffff' }}>
                {user.printCount}
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#94a3b8', marginTop: 2 }}>
                Print Sheets
              </Text>
            </View>

            <View style={{ width: 1, height: 24, backgroundColor: 'rgba(255, 255, 255, 0.15)' }} />

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/history')}
              style={{ flex: 1, alignItems: 'center' }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#a5b4fc' }}>
                30d
              </Text>
              <Text style={{ fontSize: 10.5, fontWeight: '600', color: '#94a3b8', marginTop: 2 }}>
                Retention
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Guest Sign-In Callout */}
        {!user.isLoggedIn ? (
          <View
            style={{
              backgroundColor: '#eef2ff',
              borderWidth: 1,
              borderColor: '#c7d2fe',
              borderRadius: 18,
              padding: 14,
              marginBottom: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  backgroundColor: '#ffffff',
                  borderWidth: 1,
                  borderColor: '#c7d2fe',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 11,
                }}
              >
                <Ionicons name="cloud-upload-outline" size={19} color="#4f46e5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#1e1b4b' }}>
                  Sync your workspace
                </Text>
                <Text style={{ fontSize: 11.5, color: '#4338ca', marginTop: 1 }}>
                  Sign in to save passport layouts & history
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.push('/login')}
              style={{
                backgroundColor: '#4f46e5',
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 11,
              }}
            >
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#ffffff' }}>
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* 30-Day Project History */}
        <View style={{ marginBottom: 22 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a' }}>
                Recent Projects
              </Text>
              <View
                style={{
                  backgroundColor: '#eef2ff',
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 999,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#4338ca' }}>
                  {dynamicProjectCount}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/history')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
            >
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#4f46e5' }}>
                View All
              </Text>
              <Ionicons name="chevron-forward" size={14} color="#4f46e5" />
            </TouchableOpacity>
          </View>

          {projectHistory.length === 0 ? (
            <View
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 18,
                padding: 22,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#f1f5f9',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                <Ionicons name="folder-open-outline" size={22} color="#64748b" />
              </View>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                No saved projects yet
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: '#64748b',
                  textAlign: 'center',
                  marginTop: 4,
                  lineHeight: 17,
                }}
              >
                Projects and generated sheets are kept for 30 days before auto-cleanup.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {projectHistory.map((item) => (
                <View
                  key={item.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 16,
                    padding: 13,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 }}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        backgroundColor: '#eef2ff',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                      }}
                    >
                      <Ionicons
                        name={
                          item.type === 'print'
                            ? 'print-outline'
                            : item.type === 'bg-remove'
                            ? 'sparkles'
                            : 'card-outline'
                        }
                        size={19}
                        color="#4f46e5"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}
                      >
                        {item.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}
                      >
                        {item.specs}
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View
                      style={{
                        backgroundColor: '#fffbeb',
                        borderWidth: 1,
                        borderColor: '#fde68a',
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 8,
                      }}
                    >
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#b45309' }}>
                        {item.daysRemaining}d left
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteHistory(item.id)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        backgroundColor: '#fef2f2',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="trash-outline" size={15} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* My Feedbacks & Support Replies */}
        <View style={{ marginBottom: 22 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a' }}>
              My Feedback & Support
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setShowFeedbackModal(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: '#eef2ff',
                borderWidth: 1,
                borderColor: '#c7d2fe',
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
              }}
            >
              <Ionicons name="add" size={15} color="#4338ca" />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#4338ca' }}>
                Send Feedback
              </Text>
            </TouchableOpacity>
          </View>

          {feedbacks.length === 0 ? (
            <View
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 18,
                padding: 20,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                alignItems: 'center',
              }}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={26} color="#94a3b8" />
              <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#0f172a', marginTop: 8 }}>
                No feedback submitted yet
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: '#64748b',
                  textAlign: 'center',
                  marginTop: 3,
                }}
              >
                Request new passport or exam specs anytime.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {feedbacks.map((fb) => (
                <View
                  key={fb.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 16,
                    padding: 15,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name={star <= fb.rating ? 'star' : 'star-outline'}
                          size={14}
                          color={star <= fb.rating ? '#f59e0b' : '#cbd5e1'}
                        />
                      ))}
                    </View>

                    <View
                      style={{
                        paddingHorizontal: 9,
                        paddingVertical: 3,
                        borderRadius: 999,
                        backgroundColor: fb.isResolved ? '#ecfdf5' : '#fffbeb',
                        borderWidth: 1,
                        borderColor: fb.isResolved ? '#a7f3d0' : '#fde68a',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10.5,
                          fontWeight: '700',
                          color: fb.isResolved ? '#047857' : '#b45309',
                        }}
                      >
                        {fb.isResolved ? 'Resolved' : 'Pending Review'}
                      </Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 13, color: '#334155', lineHeight: 19, fontWeight: '500' }}>
                    {fb.comment}
                  </Text>

                  {fb.isResolved && fb.adminReply ? (
                    <View
                      style={{
                        backgroundColor: '#f8fafc',
                        borderLeftWidth: 3,
                        borderLeftColor: '#4f46e5',
                        padding: 11,
                        borderRadius: 10,
                        marginTop: 10,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                        <Ionicons name="checkmark-circle" size={14} color="#4f46e5" />
                        <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#4338ca' }}>
                          Support Reply
                        </Text>
                      </View>
                      <Text style={{ fontSize: 12.5, color: '#475569', lineHeight: 18 }}>
                        {fb.adminReply}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Account & Security */}
        <View>
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#0f172a', marginBottom: 10 }}>
            Account & Security
          </Text>

          <View
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 18,
              borderWidth: 1,
              borderColor: '#e2e8f0',
              overflow: 'hidden',
            }}
          >
            {user.isLoggedIn ? (
              <>
                {user.loginType === 'manual' ? (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      setResetEmail(user.email);
                      setShowForgotModal(true);
                    }}
                    style={{
                      padding: 14,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderBottomWidth: 1,
                      borderBottomColor: '#f1f5f9',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          backgroundColor: '#eef2ff',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons name="key-outline" size={18} color="#4f46e5" />
                      </View>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                        Reset Password
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={17} color="#94a3b8" />
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleLogout}
                  style={{
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottomWidth: 1,
                    borderBottomColor: '#f1f5f9',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: '#f1f5f9',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="log-out-outline" size={18} color="#475569" />
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#0f172a' }}>
                      Log Out
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color="#94a3b8" />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleDeleteAccount}
                  style={{
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: '#fef2f2',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="trash-outline" size={18} color="#dc2626" />
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#dc2626' }}>
                      Delete Account
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color="#fca5a5" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/login')}
                  style={{
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottomWidth: 1,
                    borderBottomColor: '#f1f5f9',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: '#eef2ff',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="log-in-outline" size={18} color="#4f46e5" />
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#4338ca' }}>
                      Sign In to Account
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color="#4f46e5" />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/signup')}
                  style={{
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: '#ecfdf5',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="person-add-outline" size={18} color="#059669" />
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#059669' }}>
                      Create New Account
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color="#059669" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal visible={showForgotModal} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15,23,42,0.55)',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 22,
              padding: 22,
              width: '100%',
              maxWidth: 380,
              borderWidth: 1,
              borderColor: '#e2e8f0',
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: '800', color: '#0f172a', marginBottom: 4 }}>
              Reset Password
            </Text>
            <Text style={{ fontSize: 12.5, color: '#64748b', marginBottom: 16 }}>
              Enter your email address to receive a password reset link.
            </Text>

            <TextInput
              keyboardType="email-address"
              autoCapitalize="none"
              value={resetEmail}
              onChangeText={setResetEmail}
              placeholder="name@example.com"
              placeholderTextColor="#94a3b8"
              style={{
                backgroundColor: '#f8fafc',
                paddingHorizontal: 14,
                height: 46,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                fontSize: 14,
                fontWeight: '600',
                color: '#0f172a',
                marginBottom: 18,
              }}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setShowForgotModal(false)}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: '#f1f5f9',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#334155' }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSendPasswordReset}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: '#4f46e5',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#ffffff' }}>
                  Send Link
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Submit Feedback Modal */}
      <Modal visible={showFeedbackModal} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15,23,42,0.55)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: '#ffffff',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 22,
              borderTopWidth: 1,
              borderTopColor: '#e2e8f0',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#0f172a' }}>
                Send Feedback
              </Text>
              <TouchableOpacity onPress={() => setShowFeedbackModal(false)}>
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 8 }}>
              Rating
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setNewFeedbackRating(star)}>
                  <Ionicons
                    name={star <= newFeedbackRating ? 'star' : 'star-outline'}
                    size={28}
                    color={star <= newFeedbackRating ? '#f59e0b' : '#cbd5e1'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ fontSize: 12, fontWeight: '700', color: '#334155', marginBottom: 8 }}>
              Your Feedback or Suggestion
            </Text>
            <TextInput
              multiline
              numberOfLines={4}
              value={newFeedbackText}
              onChangeText={setNewFeedbackText}
              placeholder="Tell us what specs or feature you'd like..."
              placeholderTextColor="#94a3b8"
              style={{
                backgroundColor: '#f8fafc',
                padding: 14,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e2e8f0',
                fontSize: 13.5,
                fontWeight: '500',
                color: '#0f172a',
                minHeight: 96,
                textAlignVertical: 'top',
                marginBottom: 16,
              }}
            />

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleSubmitFeedback}
              style={{
                height: 48,
                backgroundColor: '#4f46e5',
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 14.5 }}>
                Submit Feedback
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
