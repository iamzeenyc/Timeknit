/**
 * CategoryCard Component
 * Displays a question category with progress indicator
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { QuestionCategory } from '@/types/category';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

interface CategoryCardProps {
  category: QuestionCategory;
  onPress: () => void;
}

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const progress = category.totalQuestions > 0
    ? Math.round((category.answeredQuestions / category.totalQuestions) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{category.title}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{progress}%</Text>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {category.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.progressText}>
            {category.answeredQuestions} / {category.totalQuestions} answered
          </Text>
          <Text style={styles.chevron}>›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  content: {
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: Typography.heading3,
    fontWeight: Typography.semibold,
    color: Colors.primaryGreen,
    marginRight: Spacing.md,
  },
  badge: {
    backgroundColor: Colors.accentGold,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    minWidth: 48,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
  description: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  progressText: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
  chevron: {
    fontSize: 24,
    color: Colors.primaryGreen,
    fontWeight: Typography.medium,
  },
});
