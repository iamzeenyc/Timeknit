import { Stack } from "expo-router";
import { Colors } from "@/constants/theme";
import { StoriesProvider } from "@/contexts/StoriesContext";

export default function RootLayout() {
  return (
    <StoriesProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: Colors.background,
          },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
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
        <Stack.Screen
          name="story/[id]/index"
          options={{
            headerShown: false,
            title: "Question Categories",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="story/[id]/edit"
          options={{
            headerShown: false,
            title: "Edit Story",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="story/[id]/category/[categoryId]"
          options={{
            headerShown: false,
            title: "Category Questions",
            presentation: "card",
          }}
        />
      </Stack>
    </StoriesProvider>
  );
}
