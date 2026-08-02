import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import React from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";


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

        <ScrollView className="bg-white">
            <View className="flex-1  px-4 pt-6">

                {/* Header */}
                <View className="flex-row justify-between items-center mb-8 px-5 py-6 bg-[#2d3a3a] rounded-2xl">
                    <View>
                        <Text className="text-sm text-[#fcfffc]">
                            Good Morning
                        </Text>

                        <Text className="text-3xl font-bold text-[#fcfffc]">
                            Bom~x John
                        </Text>
                    </View>

                    <Pressable
                        onPress={() => alert("Pressed")}
                        className="bg-black py-2 px-2 rounded-xl"
                    >
                        <Ionicons name="add" size={28} color="white" />
                    </Pressable>
                </View>

                {/* AI Card */}
                <View style={{ backgroundColor: "#2ba84a" }} className="flex-row items-center justify-between rounded-3xl px-5 py-6 overflow-hidden">

                    {/* Left Side */}
                    <View className="flex-1">

                        <View className="bg-[#040f0f] self-start px-5 py-2 rounded-full flex-row items-center">
                            <Ionicons
                                name="sparkles"
                                size={14}
                                color="white"
                            />

                            <Text className="text-white text-1 font-semibold ml-2">
                                AI MAGIC
                            </Text>
                        </View>

                        <Text className="text-white text-2xl font-bold mt-4 leading-8">
                            Remove Background{"\n"}
                            Instantly With AI
                        </Text>
                    </View>

                    {/* Right Side */}
                    <View className="items-center justify-center">
                        <Image
                            source={require("../../assets/images/android-icon-foreground.png")}
                            className="w-36 h-36"
                            resizeMode="contain"
                        />
                    </View>

                </View>


                <View className="flex-row justify-between mt-6 px-3">
                    <Text className="text-[#2D3A3A] font-extrabold">Quick Actions</Text>
                    <Link href={"/allTools"} className=" text-[#040f0f] font-extrabold ">All Tools ➔</Link>
                </View>

                <View className="flex-row justify-between items-center text-center gap-4 py-5">
                    <View className="flex items-center justify-center">
                        <Pressable onPress={() => router.push("/(tap)/passport")}>
                            <Ionicons
                                name="download-outline"
                                size={50}
                                color="#A855F7"
                            />
                        </Pressable>
                        <Text className="font-semibold text-slate-800 text-xs mt-1">Print & PDF</Text>
                    </View>

                    <View className="flex items-center justify-center">
                        <Pressable onPress={() => router.push("/(tap)/passport")}>
                            <Ionicons
                                name="sparkles"
                                size={50}
                                color="#8B5CF6"
                            />
                        </Pressable>
                        <Text className="font-semibold text-slate-800 text-xs mt-1">AI Remove & BG</Text>
                    </View>
                    <View className="flex items-center justify-center">
                        <Pressable onPress={() => router.push("/(tap)/passport")}>
                            <Ionicons
                                name="card-outline"
                                size={50}
                                color="#3B82F6"
                            />
                        </Pressable>
                        <Text className="font-semibold text-slate-800 text-xs mt-1">Passport & Photo</Text>
                    </View>
                </View>


                <View className="flex-row items-center justify-between gap-5 py-2">
                    <View className="flex items-center justify-center">
                        <Pressable onPress={onPressKey} >
                            <Ionicons
                                name="crop-outline"
                                size={50}
                                color="#EC4899"
                            />

                        </Pressable>
                        <Text>Social Resize</Text>
                    </View>

                    <View className="flex items-center justify-center">
                        <Pressable onPress={onPressKey}>
                            <Ionicons
                                name="layers-outline"
                                size={50}
                                color="#10B981"

                            />

                        </Pressable>
                        <Text>Photo & Editor dfd</Text>
                    </View>
                    <View className="flex items-center justify-center ">
                        <Pressable onPress={onPressKey}>
                            <Ionicons
                                name="images-outline"
                                size={50}
                                color="#F59E0B"
                            />

                        </Pressable>
                        <Text className="mt-3 text-center text-[#2D3A3A]" >Collage Photo</Text>
                    </View>
                </View>


                <View className="flex-row justify-between mt-6 px-3">
                    <Text className="text-[#2D3A3A] font-extrabold">Recent Projects</Text>
                    <Link href={"/allTools"} className=" text-[#040f0f] font-extrabold ">See All ➔</Link>
                </View>

                <View className="px-4 mt-5 flex gap-5">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingRight: 0, gap: 14 }}
                    >
                        {data.map((item, index) => (
                            <Pressable
                                key={index}
                                onPress={() => alert(item.title)}
                                className="mr- "
                            >
                                <Image
                                    source={item.image}
                                    style={{
                                        width: 100,
                                        height: 120,
                                        borderRadius: 10,
                                        overflow: "hidden",
                                        gap: 3
                                    }}
                                    //  className="w-5 h-5 rounded-3xl"
                                    resizeMode="cover"
                                />
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>
                <View style={{ backgroundColor: "#2d3a3a" }} className="flex-row items-center justify-between rounded-3xl px-5 py-6 overflow-hidden mt-5 mb-5 ">

                    {/* Left Side */}
                    <View className="flex-1">

                        <View className="bg-[#040f0f] self-start px-5 py-2 rounded-full flex-row items-center">
                            <Ionicons
                                name="sparkles"
                                size={14}
                                color="white"
                            />

                            <Text className="text-white text-1 font-semibold ml-2">
                                PREMIUM
                            </Text>
                        </View>

                        <Text className="text-white text-2xl font-bold mt-2 leading-8">
                            Unlock All AI Tools
                        </Text>
                        <Text className="text-white text-sm font-bold leading-">
                            Unlimited edit - Priority Processing...
                        </Text>
                    </View>

                    {/* Right Side */}
                    <View className="items-center justify-center">
                        <Pressable
                            onPress={() => alert("Pressed")}
                            className="bg-[#040f0f] py-2 px-2 rounded-2xl"
                        >

                            <Link className="py-3 px-5" href={"/allTools"}> <Text className="text-white ">Go Pro </Text></Link>

                        </Pressable>
                    </View>

                </View>

            </View>
        </ScrollView>
    );
};

export default Index;