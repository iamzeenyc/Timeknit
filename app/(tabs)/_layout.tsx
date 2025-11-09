/**
 * Bottom Tab Navigation Layout
 */

import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.antiqueGold,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.richWalnut,
          borderTopColor: Colors.richWalnut,
          borderTopWidth: 0,
          paddingTop: 8,
          paddingBottom: 8,
          height: 65,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          borderRadius: 0,
        },
        tabBarLabelStyle: {
          fontSize: Typography.caption,
          fontWeight: Typography.semibold,
          marginTop: 4,
        },
        tabBarBackground: () => (
          <View style={{
            flex: 1,
            backgroundColor: Colors.richWalnut,
          }} />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Stories',
          tabBarIcon: ({ color, focused }) => (
            <Feather
              name="book-open"
              size={24}
              color={focused ? Colors.antiqueGold : Colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
          tabBarIcon: ({ color, focused }) => (
            <Feather
              name="book"
              size={24}
              color={focused ? Colors.antiqueGold : Colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="family-tree"
        options={{
          title: 'Family Tree',
          tabBarIcon: ({ color, focused }) => (
            <Feather
              name="git-branch"
              size={24}
              color={focused ? Colors.antiqueGold : Colors.textSecondary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
