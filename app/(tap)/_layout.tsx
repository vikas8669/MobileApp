import { Tabs, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { HeaderSearchModal } from '@/components/common/HeaderSearchModal';

const Layout = () => {
    const router = useRouter();
    const [searchVisible, setSearchVisible] = useState(false);

    return (
        <>
            <Tabs
                screenOptions={{
                    headerShadowVisible: false,
                    headerStyle: {
                        elevation: 0,
                        shadowOpacity: 0,
                        borderBottomWidth: 0,
                    },
                    headerTitle: () => (
                        <Text
                            style={{
                                fontSize: 24,
                                fontWeight: "700",
                                color: "#2D3A3A",
                            }}
                        >
                            PrintPix
                        </Text>
                    ),
                    headerRight: () => (
                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 16,
                                marginRight: 10,
                            }}
                        >
                            <Pressable onPress={() => setSearchVisible(true)}>
                                <Ionicons name="search-outline" size={24} color="#2D3A3A" />
                            </Pressable>

                            <Pressable onPress={() => router.push('/profile')}>
                                <Ionicons name="person-circle-outline" size={28} color="#2D3A3A" />
                            </Pressable>
                        </View>
                    )
                }}
            >
                <Tabs.Screen name='index' options={{
                    title: "Home",
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
                <Tabs.Screen name='passport' options={{
                    title: "Passport",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="card" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
                <Tabs.Screen name='resume' options={{
                    title: "Resume",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="document-text-outline" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
                <Tabs.Screen name='review' options={{
                    title: "Review",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="create-outline" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
                <Tabs.Screen name='allTools' options={{
                    title: "All Tools",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="grid-outline" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
                <Tabs.Screen name='profile' options={{
                    title: "Profile",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person-circle" size={size} color={typeof color === 'string' ? color : '#2563EB'} />
                    ),
                }} />
            </Tabs>

            {/* Header Search Modal */}
            <HeaderSearchModal
                visible={searchVisible}
                onClose={() => setSearchVisible(false)}
            />
        </>
    );
}

export default Layout;
