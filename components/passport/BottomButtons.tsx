import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  onEdit: () => void;
  onPreview: () => void;
  onPrint: () => void;
}

export default function BottomButtons({
  onEdit,
  onPreview,
  onPrint,
}: Props) {
  return (
    <View className="mx-5 mt-6 mb-5 flex-row justify-between">
      
      <Pressable
        onPress={onEdit}
        className="flex-1 mr-2 h-12 rounded-xl bg-gray-100 items-center justify-center flex-row gap-2"
      >
        <Ionicons
          name="create-outline"
          size={20}
          color="#374151"
        />

        <Text className="font-semibold text-gray-700">
          Edit
        </Text>
      </Pressable>


      <Pressable
        onPress={onPreview}
        className="flex-1 mx-1 h-12 rounded-xl bg-blue-100 items-center justify-center flex-row gap-2"
      >
        <Ionicons
          name="eye-outline"
          size={20}
          color="#2563eb"
        />

        <Text className="font-semibold text-blue-600">
          Preview
        </Text>
      </Pressable>


      <Pressable
        onPress={onPrint}
        className="flex-1 ml-2 h-12 rounded-xl bg-blue-600 items-center justify-center flex-row gap-2"
      >
        <Ionicons
          name="print-outline"
          size={20}
          color="white"
        />

        <Text className="font-semibold text-white">
          Print
        </Text>
      </Pressable>

    </View>
  );
}