import { Stack } from "expo-router";
import { Colors } from "@/constants/theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: Colors.background,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          title: "Home",
        }}
      />
      <Stack.Screen
        name="new-story"
        options={{
          headerShown: false,
          title: "New Story",
          presentation: "card",
        }}
      />
    </Stack>
  );
}
