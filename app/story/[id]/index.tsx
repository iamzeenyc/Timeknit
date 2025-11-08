/**
 * Question Categories Screen
 * Displays categories of questions for a specific story project with dynamic progress
 */

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import CategoryCard from '@/components/CategoryCard';
import { QUESTION_CATEGORIES, QuestionCategory } from '@/types/category';
import { useStories } from '@/contexts/StoriesContext';
import { getQuestionsByCategory } from '@/data/categoryQuestions';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

export default function QuestionCategoriesScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getStory } = useStories();

  // Find the story project by ID
  const storyProject = getStory(id as string);

  // Calculate dynamic progress for each category
  const categoriesWithProgress = useMemo(() => {
    if (!storyProject) return QUESTION_CATEGORIES;

    return QUESTION_CATEGORIES.map(category => {
      const questions = getQuestionsByCategory(category.id);
      const totalQuestions = questions.length;

      // Count answered questions for this category
      let answeredQuestions = 0;
      if (storyProject.answers) {
        questions.forEach(question => {
          const answer = storyProject.answers?.[question.id];
          if (answer && (answer.answer?.trim() || answer.photoUris?.length)) {
            answeredQuestions++;
          }
        });
      }

      return {
        ...category,
        totalQuestions,
        answeredQuestions,
      };
    });
  }, [storyProject]);

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    const totalQuestions = categoriesWithProgress.reduce((sum, cat) => sum + cat.totalQuestions, 0);
    const totalAnswered = categoriesWithProgress.reduce((sum, cat) => sum + cat.answeredQuestions, 0);
    return totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;
  }, [categoriesWithProgress]);

  const handleCategoryPress = (category: QuestionCategory) => {
    router.push(`/story/${id}/category/${category.id}`);
  };

  if (!storyProject) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Story project not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.titleContainer}>
        <Text style={styles.title}>{storyProject.title}</Text>
        <Text style={styles.subtitle}>
          Choose a category to begin recording memories
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{QUESTION_CATEGORIES.length}</Text>
          <Text style={styles.statLabel}>Categories</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{overallProgress}%</Text>
          <Text style={styles.statLabel}>Complete</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={categoriesWithProgress}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onPress={() => handleCategoryPress(item)}
          />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  backButton: {
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  titleContainer: {
    marginBottom: Spacing.lg,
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
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
  statValue: {
    fontSize: Typography.heading2,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  errorText: {
    fontSize: Typography.heading3,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  backLink: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
});
