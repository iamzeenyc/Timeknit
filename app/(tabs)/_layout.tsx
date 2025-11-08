/**
 * Bottom Tab Navigation Layout
 */

import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Colors, Typography } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primaryGreen,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.cardBackground,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 65,
        },
        tabBarLabelStyle: {
          fontSize: Typography.caption,
          fontWeight: Typography.semibold,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Stories',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, opacity: color === Colors.primaryGreen ? 1 : 0.6 }}>
              📖
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="family-tree"
        options={{
          title: 'Family Tree',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, opacity: color === Colors.primaryGreen ? 1 : 0.6 }}>
              🌳
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}
