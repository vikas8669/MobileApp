import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  type ScrollViewInstance,
  TouchableOpacity,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface CarouselSlide {
  id: string;
  badge: string;
  badgeIcon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  ctaText: string;
  bgGradient: string; // Tailwind class
  accentColor: string;
  route: string;
}

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: '1',
    badge: 'AI MAGIC',
    badgeIcon: 'sparkles',
    title: 'Instant AI Background Removal',
    subtitle: 'Remove photo backgrounds with HD clarity & precision cutout.',
    ctaText: 'Try AI Remover',
    bgGradient: 'bg-purple-900',
    accentColor: '#9333EA',
    route: '/allTools',
  },
  {
    id: '2',
    badge: 'GOVT EXAMS',
    badgeIcon: 'checkmark-circle',
    title: 'SSC, UPSC & Banking Presets',
    subtitle: 'Auto-fit 200x230, 3.5x4.5cm and official exam photo specs.',
    ctaText: 'View Presets',
    bgGradient: 'bg-emerald-900',
    accentColor: '#059669',
    route: '/allTools',
  },
  {
    id: '3',
    badge: 'PRINT READY',
    badgeIcon: 'print',
    title: 'A4 Passport Photo Sheet',
    subtitle: 'Generate 8, 16, 32 or 52 passport photo copies ready to print.',
    ctaText: 'Create Print Sheet',
    bgGradient: 'bg-blue-900',
    accentColor: '#2563EB',
    route: '/passport',
  },
  {
    id: '4',
    badge: 'SMART KB FIT',
    badgeIcon: 'flash',
    title: 'Target Size KB Resizer',
    subtitle: 'Compress to exact 20 KB or 50 KB without losing clarity.',
    ctaText: 'Resize Target Size',
    bgGradient: 'bg-amber-900',
    accentColor: '#D97706',
    route: '/allTools',
  },
];

export default function HomeCarousel() {
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = Math.min(windowWidth - 32, 440);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const router = useRouter();

  // Auto scroll effect
  useEffect(() => {
    const timer = setInterval(() => {
      const nextIndex = (activeIndex + 1) % CAROUSEL_SLIDES.length;
      setActiveIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * cardWidth,
        animated: true,
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [activeIndex, cardWidth]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / cardWidth);
    if (index >= 0 && index < CAROUSEL_SLIDES.length) {
      setActiveIndex(index);
    }
  };

  return (
    <View className="mb-6">
      {/* Scrollable Curved Cards Carousel */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={cardWidth}
        snapToAlignment="center"
        contentContainerStyle={{ paddingHorizontal: 0 }}
      >
        {CAROUSEL_SLIDES.map((slide) => (
          <View
            key={slide.id}
            style={{ width: cardWidth }}
            className="pr-2"
          >
            <View
              className={`${slide.bgGradient} rounded-[32px] p-6 justify-between min-h-[190px] border border-white/10 shadow-xl overflow-hidden relative`}
            >
              {/* Decorative Subtle Curve Accent */}
              <View className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-xl pointer-events-none" />
              <View className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-black/20 blur-xl pointer-events-none" />

              {/* Top Badge */}
              <View className="flex-row items-center justify-between z-10">
                <View className="flex-row items-center bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                  <Ionicons name={slide.badgeIcon} size={14} color="#FFF" />
                  <Text className="text-[11px] font-bold text-white ml-1.5 uppercase tracking-wider">
                    {slide.badge}
                  </Text>
                </View>
              </View>

              {/* Title & Subtitle */}
              <View className="my-2 z-10">
                <Text className="text-xl font-extrabold text-white leading-tight mb-1">
                  {slide.title}
                </Text>
                <Text className="text-xs text-white/80 leading-relaxed font-medium" numberOfLines={2}>
                  {slide.subtitle}
                </Text>
              </View>

              {/* Bottom CTA Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push(slide.route as any)}
                className="self-start bg-white py-2.5 px-4 rounded-2xl flex-row items-center gap-2 shadow-md z-10"
              >
                <Text className="text-xs font-bold text-slate-900">
                  {slide.ctaText}
                </Text>
                <Ionicons name="arrow-forward-circle" size={18} color="#0F172A" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Curved Carousel Pagination Indicators */}
      <View className="flex-row justify-center items-center gap-1.5 mt-3">
        {CAROUSEL_SLIDES.map((_, idx) => (
          <View
            key={idx}
            className={`h-2 rounded-full ${
              activeIndex === idx
                ? 'w-7 bg-blue-600'
                : 'w-2 bg-slate-300 dark:bg-slate-700'
            }`}
          />
        ))}
      </View>
    </View>
  );
}
