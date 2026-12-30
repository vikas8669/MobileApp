import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export interface CarouselSlide {
  id: string;
  badge: string;
  badgeIcon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  ctaText: string;
  metricLabel: string;
  metricSub: string;
  backdropColor: string;
  cardBgColor: string;
  accentColor: string;
  iconName: keyof typeof Ionicons.glyphMap;
  route: string;
}

export const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: '1',
    badge: 'AI STUDIO',
    badgeIcon: 'sparkles',
    title: 'Instant AI Background Removal Coming Soon',
    subtitle: 'Studio-grade HD cutout & solid backdrop swap in one tap.',
    ctaText: 'Try AI Remover',
    metricLabel: 'HD',
    metricSub: 'Cutout',
    backdropColor: '#3B0764',
    cardBgColor: '#581C87',
    accentColor: '#C084FC',
    iconName: 'sparkles',
    route: '/allTools',
  },
  {
    id: '2',
    badge: 'GOVT EXAMS',
    badgeIcon: 'checkmark-circle',
    title: 'SSC, UPSC & Banking Presets',
    subtitle: 'Exact 200x230px, 3.5x4.5cm & signature exam guidelines.',
    ctaText: 'View Presets',
    metricLabel: '100%',
    metricSub: 'Exam Fit',
    backdropColor: '#064E3B',
    cardBgColor: '#047857',
    accentColor: '#6EE7B7',
    iconName: 'shield-checkmark',
    route: '/allTools',
  },
  {
    id: '3',
    badge: 'CAREER PRO',
    badgeIcon: 'document-text',
    title: 'ATS Resume & CV Builder',
    subtitle: 'Choose verified templates & export crisp A4 PDFs instantly.',
    ctaText: 'Build Resume',
    metricLabel: 'ATS',
    metricSub: 'Ready PDF',
    backdropColor: '#1E1B4B',
    cardBgColor: '#3730A3',
    accentColor: '#A5B4FC',
    iconName: 'document-text',
    route: '/resume',
  },
  {
    id: '4',
    badge: 'PRINT READY',
    badgeIcon: 'print',
    title: 'A4 Passport Photo Sheet',
    subtitle: 'Generate 8, 16, 32 or 52 copies arranged cleanly for print.',
    ctaText: 'Create Sheet',
    metricLabel: '600',
    metricSub: 'DPI Print',
    backdropColor: '#1E3A8A',
    cardBgColor: '#1D4ED8',
    accentColor: '#93C5FD',
    iconName: 'print',
    route: '/passport',
  },
  {
    id: '5',
    badge: 'SMART KB FIT',
    badgeIcon: 'flash',
    title: 'Target Size KB Resizer',
    subtitle: 'Compress photos accurately to 20 KB or 50 KB without blur.',
    ctaText: 'Resize Now',
    metricLabel: '20KB',
    metricSub: 'Exact Fit',
    backdropColor: '#78350F',
    cardBgColor: '#B45309',
    accentColor: '#FCD34D',
    iconName: 'flash',
    route: '/allTools',
  },
];

interface HomeCarouselProps {
  scrollX?: Animated.Value;
  slideWidth?: number;
  onIndexChange?: (index: number) => void;
}

export default function HomeCarousel({
  scrollX: externalScrollX,
  slideWidth,
  onIndexChange,
}: HomeCarouselProps) {
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = slideWidth ?? Math.min(windowWidth - 32, 460);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const fallbackScrollX = useRef(new Animated.Value(0)).current;
  const scrollX = externalScrollX ?? fallbackScrollX;
  const router = useRouter();

  const goToSlide = (index: number) => {
    const safeIndex = Math.max(0, Math.min(index, CAROUSEL_SLIDES.length - 1));
    setActiveIndex(safeIndex);
    onIndexChange?.(safeIndex);
    scrollViewRef.current?.scrollTo({
      x: safeIndex * cardWidth,
      animated: true,
    });
  };

  // Auto-scroll smoothly when user is not dragging
  useEffect(() => {
    const timer = setInterval(() => {
      if (isDraggingRef.current) return;
      const nextIndex = (activeIndex + 1) % CAROUSEL_SLIDES.length;
      setActiveIndex(nextIndex);
      onIndexChange?.(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * cardWidth,
        animated: true,
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [activeIndex, cardWidth, onIndexChange]);

  const handleScrollSync = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / cardWidth);
    if (index >= 0 && index < CAROUSEL_SLIDES.length && index !== activeIndex) {
      setActiveIndex(index);
      onIndexChange?.(index);
    }
  };

  return (
    <View style={{ width: cardWidth, alignSelf: 'center' }}>
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => {
          isDraggingRef.current = true;
        }}
        onScrollEndDrag={() => {
          isDraggingRef.current = false;
        }}
        onMomentumScrollEnd={() => {
          isDraggingRef.current = false;
        }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: false,
            listener: handleScrollSync,
          }
        )}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={cardWidth}
        snapToAlignment="start"
      >
        {CAROUSEL_SLIDES.map((slide) => (
          <View key={slide.id} style={{ width: cardWidth, paddingHorizontal: 2 }}>
            <TouchableOpacity
              activeOpacity={0.94}
              onPress={() => router.push(slide.route as any)}
              style={{
                backgroundColor: slide.cardBgColor,
                borderRadius: 24,
                padding: 18,
                minHeight: 172,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.22)',
                overflow: 'hidden',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.25,
                shadowRadius: 14,
                elevation: 8,
              }}
            >
              {/* Ambient decorative circles */}
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  right: -28,
                  top: -28,
                  width: 130,
                  height: 130,
                  borderRadius: 65,
                  backgroundColor: 'rgba(255,255,255,0.10)',
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: -24,
                  bottom: -36,
                  width: 110,
                  height: 110,
                  borderRadius: 55,
                  backgroundColor: 'rgba(0,0,0,0.16)',
                }}
              />

              {/* Left Copy & CTA */}
              <View style={{ flex: 1, paddingRight: 12, justifyContent: 'space-between' }}>
                <View
                  style={{
                    alignSelf: 'flex-start',
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.28)',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    marginBottom: 8,
                  }}
                >
                  <Ionicons name={slide.badgeIcon} size={12} color="#FFFFFF" />
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color: '#FFFFFF',
                      marginLeft: 5,
                      letterSpacing: 0.8,
                    }}
                  >
                    {slide.badge}
                  </Text>
                </View>

                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 18,
                    fontWeight: '800',
                    color: '#FFFFFF',
                    lineHeight: 23,
                    marginBottom: 4,
                  }}
                >
                  {slide.title}
                </Text>

                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 11.5,
                    fontWeight: '500',
                    color: 'rgba(255,255,255,0.85)',
                    lineHeight: 16,
                    marginBottom: 12,
                  }}
                >
                  {slide.subtitle}
                </Text>

                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: '#FFFFFF',
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#0F172A' }}>
                    {slide.ctaText}
                  </Text>
                  <Ionicons name="arrow-forward-circle" size={16} color="#0F172A" />
                </View>
              </View>

              {/* Right Showcase Tile */}
              <View
                style={{
                  width: 90,
                  height: 118,
                  borderRadius: 20,
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.25)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 8,
                }}
              >
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 15,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 8,
                  }}
                >
                  <Ionicons name={slide.iconName} size={24} color={slide.accentColor} />
                </View>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '900',
                    color: '#FFFFFF',
                    letterSpacing: 0.3,
                  }}
                >
                  {slide.metricLabel}
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '600',
                    color: 'rgba(255,255,255,0.82)',
                    marginTop: 1,
                  }}
                >
                  {slide.metricSub}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        ))}
      </Animated.ScrollView>

      {/* Pagination Dots */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 6,
          marginTop: 12,
        }}
      >
        {CAROUSEL_SLIDES.map((slide, idx) => {
          const isActive = activeIndex === idx;
          return (
            <TouchableOpacity
              key={slide.id}
              onPress={() => goToSlide(idx)}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              style={{
                height: 7,
                width: isActive ? 24 : 7,
                borderRadius: 999,
                backgroundColor: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.42)',
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
