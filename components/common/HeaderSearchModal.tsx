import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GOVT_PRESETS } from '@/constants/govtPresets';
import { PresetItem } from '@/types/preset';

interface HeaderSearchModalProps {
  visible: boolean;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  title: string;
  category: string;
  specs: string;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  presetData?: PresetItem;
}

const STATIC_SEARCH_ITEMS: SearchItem[] = [
  {
    id: 'tool-1',
    title: 'AI Background Removal',
    category: 'AI Tool',
    specs: '1-Tap Cutout • Solid Color BG',
    route: '/allTools',
    icon: 'sparkles',
    color: '#9333EA',
  },
  {
    id: 'tool-2',
    title: 'Target KB Resizer',
    category: 'Compression',
    specs: 'Compress to 20KB or 50KB',
    route: '/allTools',
    icon: 'resize-outline',
    color: '#DC2626',
  },
  {
    id: 'tool-3',
    title: 'A4 Passport Print Sheet',
    category: 'Print Tool',
    specs: '8, 16, 32 or 52 Copies on A4',
    route: '/passport',
    icon: 'print-outline',
    color: '#2563EB',
  },
  {
    id: 'tool-4',
    title: 'Directional Crop & Framing',
    category: 'Editor',
    specs: 'Up, Down, Left, Right D-Pad',
    route: '/allTools',
    icon: 'crop-outline',
    color: '#059669',
  },
];

export const HeaderSearchModal: React.FC<HeaderSearchModalProps> = ({
  visible,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const androidStatusBarHeight = StatusBar.currentHeight || 28;
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? androidStatusBarHeight : 0) + 8;

  // Combine static tools + GOVT_PRESETS into searchable list
  const allPresets: SearchItem[] = React.useMemo(() => {
    const presetItems: SearchItem[] = [];

    GOVT_PRESETS.forEach((group) => {
      group.items.forEach((item) => {
        presetItems.push({
          id: `preset-${item.name}`,
          title: item.name,
          category: group.group,
          specs: `${item.width}×${item.height} px ${
            item.targetKB ? `• Max ${item.targetKB} KB` : ''
          }`,
          route: '/allTools',
          icon: 'card-outline',
          color: '#2563EB',
          presetData: item,
        });
      });
    });

    return [...STATIC_SEARCH_ITEMS, ...presetItems];
  }, []);

  // Filtered search results
  const filteredResults = React.useMemo(() => {
    if (!query.trim()) return allPresets.slice(0, 8);
    const q = query.toLowerCase().trim();
    return allPresets.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
    );
  }, [query, allPresets]);

  const handleSelectItem = (item: SearchItem) => {
    onClose();
    setQuery('');

    if (item.presetData) {
      router.push({
        pathname: '/allTools',
        params: {
          presetName: item.presetData.name,
          width: item.presetData.width.toString(),
          height: item.presetData.height.toString(),
          targetKB: item.presetData.targetKB ? item.presetData.targetKB.toString() : '',
          isCircular: item.presetData.isCircular ? 'true' : 'false',
        },
      });
    } else {
      router.push(item.route as any);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-white" style={{ paddingTop: topPadding }}>
        {/* Header Search Bar */}
        <View className="flex-row items-center px-4 py-3 border-b border-slate-200 gap-3">
          <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-slate-100">
            <Ionicons name="arrow-back" size={20} color="#0F172A" />
          </TouchableOpacity>

          <View className="flex-1 flex-row items-center bg-slate-100 px-3.5 py-2.5 rounded-2xl border border-slate-200">
            <Ionicons name="search-outline" size={18} color="#64748B" className="mr-2" />
            <TextInput
              autoFocus
              placeholder="Search SSC, IBPS, Passport, 50KB..."
              placeholderTextColor="#94A3B8"
              value={query}
              onChangeText={setQuery}
              className="flex-1 text-slate-900 font-semibold text-sm p-0"
            />
            {query ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Search Results List */}
        <ScrollView className="flex-1 px-4 py-3" keyboardShouldPersistTaps="handled">
          <Text className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-1">
            {query.trim() ? `Search Results (${filteredResults.length})` : 'Popular Presets & Tools'}
          </Text>

          {filteredResults.length === 0 ? (
            <View className="items-center justify-center py-16">
              <View className="w-16 h-16 rounded-full bg-slate-100 justify-center items-center mb-3">
                <Ionicons name="search" size={28} color="#94A3B8" />
              </View>
              <Text className="text-base font-bold text-slate-800">No Presets Found</Text>
              <Text className="text-xs text-slate-400 mt-1">Try searching "SSC", "Passport", or "50KB"</Text>
            </View>
          ) : (
            <View className="gap-2.5 mb-8">
              {filteredResults.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelectItem(item)}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 flex-row items-center justify-between active:bg-slate-50 shadow-sm"
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View
                      className="w-10 h-10 rounded-xl justify-center items-center mr-3"
                      style={{ backgroundColor: `${item.color}15` }}
                    >
                      <Ionicons name={item.icon} size={20} color={item.color} />
                    </View>

                    <View className="flex-1">
                      <Text className="font-extrabold text-slate-900 text-sm">
                        {item.title}
                      </Text>
                      <Text className="text-xs text-slate-500 mt-0.5 font-medium">
                        {item.specs}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-1">
                    <View className="bg-slate-100 px-2 py-1 rounded-md">
                      <Text className="text-[10px] font-bold text-slate-600">
                        {item.category}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};
