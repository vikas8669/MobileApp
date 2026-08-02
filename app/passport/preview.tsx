import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import React from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function Preview() {
  const printPassport = async () => {
    const html = `
      <html>
      <body style="
        margin:20px;
        display:flex;
        flex-wrap:wrap;
        justify-content:center;
      ">

        ${Array.from({ length: 16 })
          .map(
            () => `
            <img
              src="https://picsum.photos/300"
              style="
                width:35mm;
                height:45mm;
                margin:2mm;
                object-fit:cover;
              "
            />
          `
          )
          .join("")}

      </body>
      </html>
    `;

    await Print.printAsync({
      html,
    });
  };

  return (
    <ScrollView className="flex-1 bg-[#F8FAFC]">

      {/* Header */}

      <View className="px-5 pt-6 flex-row items-center">

        <Ionicons
          name="document-text-outline"
          size={28}
          color="#2563EB"
        />

        <Text className="text-2xl font-bold ml-3">
          Print Preview
        </Text>

      </View>

      {/* A4 Sheet */}

      <View className="items-center mt-8">

        <View
          className="bg-white rounded-3xl shadow-lg p-4"
          style={{
            width: 280,
            height: 400,
          }}
        >

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {Array.from({ length: 16 }).map((_, index) => (
              <Image
                key={index}
                source={require("../../assets/vikas.jpg")}
                style={{
                  width: 45,
                  height: 58,
                  margin: 3,
                  borderRadius: 4,
                }}
              />
            ))}
          </View>

        </View>

      </View>

      {/* Buttons */}

      <View className="px-5 mt-10">

        <Pressable
          onPress={printPassport}
          className="bg-blue-600 rounded-2xl py-5 items-center"
        >
          <Text className="text-white text-lg font-bold">
            Print Passport Sheet
          </Text>
        </Pressable>

        <Pressable
          className="bg-gray-900 rounded-2xl py-5 items-center mt-4"
        >
          <Text className="text-white text-lg font-bold">
            Save as PDF
          </Text>
        </Pressable>

      </View>

      <View className="h-10" />

    </ScrollView>
  );
}