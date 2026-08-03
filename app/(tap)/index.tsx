// import { Ionicons } from "@expo/vector-icons";
import { Link, } from "expo-router";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import HomeHeader from "../components/home/HomeHeader";
import AiBanner from "../components/home/AiBanner";
import QuickActionsGrid from "../components/home/QuickActionItem";
import PremiumCard from "../components/home/PremiumCard";
import RecentProjects from "../components/home/RecentProjects";


const Index = () => {

    const data = [
        {
            title: "Photo Editor",
            image: require("../../assets/expo-5.jpg"),
        },
        {
            title: "Passport Photo",
            image: require("../../assets/expo-6.jpg"),
        },
        {
            title: "AI Remove BG",
            // image: require("../../assets/vikas.jpg"),
        },
        {
            title: "AI Remove BG",
            image: require("../../assets/expo-7.jpg"),
        },
        {
            title: "Collage",
            image: require("../../assets/expo-4.jpg"),
        },
    ];

    const onPressKey = () => {
        alert("Commin soon...")
    }

    return (

        <ScrollView className="flex-1 bg-white">
            <View className="px-4 pt-6">

                <HomeHeader />

                <AiBanner />

                {/* Quick Actions */}
                <View className="flex-row justify-between mt-6 mb-4">
                    <Text className="font-extrabold text-[#2D3A3A]">
                        Quick Actions
                    </Text>

                    <Link
                        href="/allTools"
                        className="font-bold text-[#040F0F]"
                    >
                        All Tools ➜
                    </Link>
                </View>

                <QuickActionsGrid />

                {/* Recent Projects */}
                <View className="flex-row justify-between mt-8 mb-4">
                    <Text className="font-extrabold text-[#2D3A3A]">
                        Recent Projects
                    </Text>

                    <Link
                        href="/allTools"
                        className="font-bold text-[#040F0F]"
                    >
                        See All ➜
                    </Link>
                </View>

                <RecentProjects />

                <PremiumCard />

            </View>
        </ScrollView>
    );
};

export default Index;