/**
 * Family Book Screen - Coming Soon Placeholder
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '@/constants/theme';

export default function BookScreen() {
  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Feather name="book" size={80} color={Colors.antiqueGold} />
        </View>

        <Text style={styles.title}>The Family Book</Text>

        <View style={styles.flourish}>
          <View style={styles.flourishLine} />
          <Feather name="star" size={16} color={Colors.antiqueGold} />
          <View style={styles.flourishLine} />
        </View>

        <Text style={styles.message}>Coming Soon</Text>

        <Text style={styles.description}>
          Your family&apos;s memories and stories will soon be beautifully compiled into a treasured keepsake book.
        </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: Colors.richWalnut,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    marginBottom: 65, // Tab bar height
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
    backgroundColor: Colors.cardBackground,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: Colors.antiqueGold,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.richWalnut,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  flourish: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    width: '100%',
  },
  flourishLine: {
    height: 1,
    backgroundColor: Colors.antiqueGold,
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  message: {
    fontSize: Typography.heading2,
    fontWeight: Typography.semibold,
    color: Colors.antiqueGold,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 400,
  },
});
