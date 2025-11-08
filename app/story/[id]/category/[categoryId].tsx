/**
 * Category Questions Screen - Placeholder
 * Will display the list of questions for a specific category
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { QUESTION_CATEGORIES } from '@/types/category';
import { useStories } from '@/contexts/StoriesContext';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

export default function CategoryQuestionsScreen() {
  const router = useRouter();
  const { id, categoryId } = useLocalSearchParams<{ id: string; categoryId: string }>();
  const { getStory } = useStories();

  const storyProject = getStory(id as string);
  const category = QUESTION_CATEGORIES.find(cat => cat.id === categoryId);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Back to Categories</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{category?.title || 'Category'}</Text>
        <Text style={styles.subtitle}>
          {storyProject?.title || 'Story Project'}
        </Text>

        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            The list of questions for this category will appear here.
            {'\n\n'}
            Each question will be displayed in an easy-to-navigate format,
            allowing the user to record answers through text, audio, or images.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    paddingVertical: Spacing.sm,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  placeholder: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  placeholderText: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
