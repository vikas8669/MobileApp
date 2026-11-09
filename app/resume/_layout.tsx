import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function ResumeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="personal" />
      <Stack.Screen name="education" />
      <Stack.Screen name="experience" />
      <Stack.Screen name="skills" />
      <Stack.Screen name="custom" />
      <Stack.Screen name="preview" />
      <Stack.Screen name="export" />
    </Stack>
  );
}
