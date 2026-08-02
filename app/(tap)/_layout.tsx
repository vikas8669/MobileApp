import { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
// #0D0B1A
const Layout = () => {
    return (
        <Tabs
            screenOptions={{
                headerShadowVisible: false,
                //  headerShown: true, // Removes header border/shadow
                headerStyle: {
                    elevation: 0, // Android
                    shadowOpacity: 0, // iOS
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
            <Pressable onPress={() => alert("Search")}>
              <Ionicons name="search-outline" size={24} color="#2D3A3A" />
            </Pressable>

            <Pressable onPress={() => alert("Notifications")}>
              <Ionicons name="notifications-outline" size={24} color="#2D3A3A" />
            </Pressable>

            <Pressable onPress={() => alert("Profile")}>
              <Ionicons name="person-circle-outline" size={28} color="#2D3A3A" />
            </Pressable>
          </View>
        

    )}}
        >
            <Tabs.Screen name='index' options={{
                title: "Home",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="home" size={size} color={color} />
                ),
            }}
            />
            <Tabs.Screen name='ai' options={{
                title: "Ai",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="sparkles" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name='passport' options={{
                title: "Passport",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="card" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name='profile' options={{
                title: "Profile",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="person-circle" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name='review' options={{
                title: "Review",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="create-outline" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name='allTools' options={{
                title: "All Tools",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="create-outline" size={size} color={color} />
                ),
            }} />

        </Tabs>
    );
}

export default Layout;
