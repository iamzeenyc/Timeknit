/**
 * Start a New Story Screen
 * Allows users to create a new story project with starter questions
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import ExpandableQuestion from '@/components/ExpandableQuestion';
import PrimaryButton from '@/components/PrimaryButton';
import { GETTING_STARTED_QUESTIONS } from '@/data/categoryQuestions';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useStories } from '@/contexts/StoriesContext';

interface AnswerData {
  text: string;
  photoUri?: string;
}

interface Answers {
  [questionId: string]: AnswerData;
}

export default function NewStoryScreen() {
  const router = useRouter();
  const { addStory } = useStories();
  const [storyTitle, setStoryTitle] = useState('');
  const [answers, setAnswers] = useState<Answers>({});
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAnswerChange = (questionId: string, text: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        text,
      },
    }));
  };

  const handlePhotoChange = (questionId: string, photoUri: string | undefined) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        text: prev[questionId]?.text || '',
        photoUri,
      },
    }));
  };

  const handleToggleQuestion = (questionId: string) => {
    setExpandedQuestion(prev => prev === questionId ? null : questionId);
  };

  const handleSaveStory = async () => {
    // Validate that a title is provided
    if (!storyTitle.trim()) {
      Alert.alert(
        'Title Required',
        'Please enter a title for your story before saving.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Count answered questions (text or photo)
    const answeredCount = Object.values(answers).filter(
      a => a.text.trim() || a.photoUri
    ).length;

    // Count photos attached
    const photoCount = Object.values(answers).filter(a => a.photoUri).length;

    const photoText = photoCount > 0
      ? ` and ${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}`
      : '';

    try {
      setSaving(true);

      // Calculate initial progress based on answered questions
      const totalQuestions = GETTING_STARTED_QUESTIONS.length;
      const progress = totalQuestions > 0
        ? Math.round((answeredCount / totalQuestions) * 100)
        : 0;

      // Convert answers to QuestionAnswer format
      const now = new Date();
      const formattedAnswers: { [questionId: string]: any } = {};
      Object.entries(answers).forEach(([questionId, answerData]) => {
        if (answerData.text.trim() || answerData.photoUri) {
          formattedAnswers[questionId] = {
            questionId,
            categoryId: 'getting-started',
            answer: answerData.text.trim(),
            photoUris: answerData.photoUri ? [answerData.photoUri] : undefined,
            answeredAt: now,
            lastModified: now,
          };
        }
      });

      // Create the new story
      await addStory({
        title: storyTitle.trim(),
        subject: storyTitle.trim(), // Use title as subject for now
        description: answeredCount > 0
          ? `Started with ${answeredCount} ${answeredCount === 1 ? 'answer' : 'answers'}`
          : undefined,
        progress,
        answers: Object.keys(formattedAnswers).length > 0 ? formattedAnswers : undefined,
      });

      // Show success message and navigate back
      Alert.alert(
        'Story Created!',
        `"${storyTitle}" has been created with ${answeredCount} starter ${answeredCount === 1 ? 'answer' : 'answers'}${photoText}.\n\nYou can continue adding more memories anytime.`,
        [
          {
            text: 'Continue',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving story:', error);
      Alert.alert(
        'Error',
        'Failed to save the story. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setSaving(false);
    }
  };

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
            <Text style={styles.backButtonText}>← Cancel</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.titleSection}>
            <Text style={styles.pageTitle}>Create a New Story</Text>
            <Text style={styles.subtitle}>
              Give your story a title and answer a few starter questions to begin
              preserving precious memories.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Story Title</Text>
              <TextInput
                style={styles.titleInput}
                placeholder="e.g., Grandpa Bill's Memories"
                placeholderTextColor={Colors.textSecondary}
                value={storyTitle}
                onChangeText={setStoryTitle}
                autoCapitalize="words"
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.questionsSection}>
            <Text style={styles.sectionTitle}>Starter Questions</Text>
            <Text style={styles.sectionSubtitle}>
              Answer any questions that resonate with you. You can always add more
              later.
            </Text>

            {GETTING_STARTED_QUESTIONS.map(question => (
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

        <View style={styles.footer}>
          <PrimaryButton
            title={saving ? "Saving..." : "Save Story"}
            onPress={handleSaveStory}
            disabled={!storyTitle.trim() || saving}
          />
          {saving && (
            <View style={styles.savingIndicator}>
              <ActivityIndicator size="small" color={Colors.primaryGreen} />
              <Text style={styles.savingText}>Creating your story...</Text>
            </View>
          )}
        </View>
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
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  backButton: {
    paddingVertical: Spacing.sm,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  titleSection: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  pageTitle: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  titleInput: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textPrimary,
    minHeight: 56,
  },
  questionsSection: {
    paddingBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.heading2,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.sm,
  },
  sectionSubtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  savingIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  savingText: {
    marginLeft: Spacing.sm,
    fontSize: Typography.body,
    color: Colors.textSecondary,
  },
});
