/**
 * Category Questions Screen
 * Reusable screen for answering questions in any category with auto-save
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useStories } from '@/contexts/StoriesContext';
import { QUESTION_CATEGORIES } from '@/types/category';
import { getQuestionsByCategory } from '@/data/categoryQuestions';
import ExpandableQuestion from '@/components/ExpandableQuestion';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

interface AnswerData {
  text: string;
  photoUri?: string;
}

interface Answers {
  [questionId: string]: AnswerData;
}

export default function CategoryQuestionsScreen() {
  const router = useRouter();
  const { id, categoryId } = useLocalSearchParams<{ id: string; categoryId: string }>();
  const { getStory, saveAnswer } = useStories();

  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Answers>({});
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [autoSaving, setAutoSaving] = useState(false);

  const storyProject = getStory(id as string);
  const category = QUESTION_CATEGORIES.find(cat => cat.id === categoryId);
  const questions = getQuestionsByCategory(categoryId as string);

  const loadAnswers = useCallback(() => {
    try {
      if (!storyProject || !storyProject.answers) {
        setLoading(false);
        return;
      }

      // Load answers for this category's questions
      const loadedAnswers: Answers = {};
      questions.forEach(question => {
        const savedAnswer = storyProject.answers?.[question.id];
        if (savedAnswer) {
          loadedAnswers[question.id] = {
            text: savedAnswer.answer || '',
            photoUri: savedAnswer.photoUris && savedAnswer.photoUris.length > 0
              ? savedAnswer.photoUris[0]
              : undefined,
          };
        }
      });

      setAnswers(loadedAnswers);
    } catch (error) {
      console.error('Error loading answers:', error);
    } finally {
      setLoading(false);
    }
  }, [storyProject, questions]);

  // Load existing answers on mount
  useEffect(() => {
    loadAnswers();
  }, [loadAnswers]);

  // Auto-save function - debounced
  const autoSaveAnswer = useCallback(async (questionId: string, answerData: AnswerData) => {
    if (!id) return;

    try {
      setAutoSaving(true);
      const now = new Date();

      await saveAnswer(id as string, questionId, {
        questionId,
        categoryId: categoryId as string,
        answer: answerData.text.trim(),
        photoUris: answerData.photoUri ? [answerData.photoUri] : undefined,
        answeredAt: now,
        lastModified: now,
      });
    } catch (error) {
      console.error('Error auto-saving answer:', error);
      // Silently fail for auto-save - don't interrupt user
    } finally {
      setAutoSaving(false);
    }
  }, [id, categoryId, saveAnswer]);

  // Debounce timer
  const [saveTimeouts, setSaveTimeouts] = useState<{ [key: string]: ReturnType<typeof setTimeout> }>({});

  const handleAnswerChange = (questionId: string, text: string) => {
    // Update local state immediately for responsive UI
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        text,
      },
    }));

    // Clear existing timeout for this question
    if (saveTimeouts[questionId]) {
      clearTimeout(saveTimeouts[questionId]);
    }

    // Set new timeout to auto-save after 1 second of no typing
    const newTimeout = setTimeout(() => {
      const answerData = {
        text,
        photoUri: answers[questionId]?.photoUri,
      };
      autoSaveAnswer(questionId, answerData);
    }, 1000);

    setSaveTimeouts(prev => ({
      ...prev,
      [questionId]: newTimeout,
    }));
  };

  const handlePhotoChange = async (questionId: string, photoUri: string | undefined) => {
    // Update local state immediately
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        text: prev[questionId]?.text || '',
        photoUri,
      },
    }));

    // Save immediately when photo changes (no debounce)
    const answerData = {
      text: answers[questionId]?.text || '',
      photoUri,
    };
    await autoSaveAnswer(questionId, answerData);
  };

  const handleToggleQuestion = (questionId: string) => {
    setExpandedQuestion(prev => prev === questionId ? null : questionId);
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      Object.values(saveTimeouts).forEach(timeout => clearTimeout(timeout));
    };
  }, [saveTimeouts]);

  if (!storyProject || !category) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {!storyProject ? 'Story not found' : 'Category not found'}
          </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primaryGreen} />
          <Text style={styles.loadingText}>Loading questions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Back to Categories</Text>
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text style={styles.title}>{category.title}</Text>
            <View style={styles.statusRow}>
              <Text style={styles.subtitle}>{storyProject.title}</Text>
              {autoSaving && (
                <View style={styles.autoSaveIndicator}>
                  <ActivityIndicator size="small" color={Colors.accentGold} />
                  <Text style={styles.autoSaveText}>Saving...</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.questionsSection}>
            <Text style={styles.sectionSubtitle}>
              All changes are saved automatically as you type. Feel free to take
              your time with each question.
            </Text>

            {questions.map(question => (
              <ExpandableQuestion
                key={question.id}
                question={{
                  id: question.id,
                  question: question.question,
                  order: question.order,
                }}
                answer={answers[question.id]?.text || ''}
                photoUri={answers[question.id]?.photoUri}
                onAnswerChange={(text) => handleAnswerChange(question.id, text)}
                onPhotoChange={(uri) => handlePhotoChange(question.id, uri)}
                isExpanded={expandedQuestion === question.id}
                onToggle={() => handleToggleQuestion(question.id)}
              />
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  backButton: {
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  titleContainer: {
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  autoSaveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.accentGold,
  },
  autoSaveText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.small,
    color: Colors.accentGold,
    fontWeight: Typography.semibold,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  questionsSection: {
    paddingBottom: Spacing.xl,
  },
  sectionSubtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.body,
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
