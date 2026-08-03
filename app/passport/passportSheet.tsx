import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import * as Print from "expo-print";

const layouts = [
  { title: "8", count: 8 },
  { title: "16", count: 16 },
  { title: "32", count: 32 },
  { title: "56", count: 56 },
];

export default function PassportSheet() {
  const [selected, setSelected] = useState(16);

  const photoSize = useMemo(() => {
    switch (selected) {
      case 8:
        return 78;
      case 16:
        return 56;
      case 32:
        return 40;
      case 56:
        return 30;
      default:
        return 56;
    }
  }, [selected]);

  async function printSheet() {
    const html = `
      <html>
      <body style="
        width:210mm;
        height:297mm;
        display:flex;
        flex-wrap:wrap;
        justify-content:center;
        align-content:flex-start;
        padding:10mm;
      ">
      ${Array.from({ length: selected })
        .map(
          () => `
        <img
          src="https://picsum.photos/400"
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

    await Print.printAsync({ html });
  }

  return (
    <ScrollView className="flex-1 bg-[#F8FAFC]">
      <Stack.Screen
        options={{
          title: "Passport Sheet Layout",
          headerTitle: "Passport Sheet Layout",
        }}
      />

      <View className="px-5 pt-6">

        <Text className="text-3xl font-bold">
          Passport Sheet
        </Text>

        <Text className="text-gray-500 mt-2">
          Choose how many passport photos you want on one A4 page.
        </Text>

      </View>

      {/* Layout Selector */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-6"
        contentContainerStyle={{
          paddingHorizontal:20,
          gap:12,
        }}
      >
        {layouts.map((item)=>(
          <Pressable
            key={item.count}
            onPress={()=>setSelected(item.count)}
            className={`rounded-2xl px-6 py-4 ${
              selected===item.count
                ? "bg-blue-600"
                : "bg-white"
            }`}
          >
            <Text
              className={`font-bold ${
                selected===item.count
                  ? "text-white"
                  : "text-black"
              }`}
            >
              {item.title}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* A4 Preview */}

      <View className="items-center mt-8">

        <View
          className="bg-white rounded-3xl shadow-lg p-3"
          style={{
            width:310,
            height:430,
          }}
        >

          <View
            style={{
              flexDirection:"row",
              flexWrap:"wrap",
              justifyContent:"center",
            }}
          >
            {Array.from({ length:selected }).map((_,index)=>(
              <Image
                key={index}
                source={require("../../assets/vikas.jpg")}
                style={{
                  width:photoSize,
                  height:photoSize*1.28,
                  margin:2,
                  borderRadius:3,
                }}
              />
            ))}
          </View>

        </View>

      </View>

      {/* Information */}

      <View className="mx-5 mt-8 bg-white rounded-3xl p-5">

        <View className="flex-row items-center">

          <Ionicons
            name="information-circle"
            size={24}
            color="#2563EB"
          />

          <Text className="font-bold text-lg ml-2">
            Print Information
          </Text>

        </View>

        <Text className="mt-4 text-gray-600">
          • A4 Paper{"\n"}
          • Passport Size: 35 × 45 mm{"\n"}
          • High Quality Printing{"\n"}
          • Borderless Preview
        </Text>

      </View>

      {/* Print Button */}

      <View className="px-5 mt-8">

        <Pressable
          onPress={printSheet}
          className="bg-blue-600 rounded-2xl py-5 items-center"
        >
          <Text className="text-white text-lg font-bold">
            Print A4 Sheet
          </Text>
        </Pressable>

      </View>

      <View className="h-12" />

    </ScrollView>
  );
}