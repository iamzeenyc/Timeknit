/**
 * Edit Story Screen
 * Allows users to edit an existing story project with starter questions
 */

import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import ExpandableQuestion from '@/components/ExpandableQuestion';
import PrimaryButton from '@/components/PrimaryButton';
import { STARTER_QUESTIONS } from '@/types/question';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useStories } from '@/contexts/StoriesContext';

interface AnswerData {
  text: string;
  photoUri?: string;
}

interface Answers {
  [questionId: string]: AnswerData;
}

export default function EditStoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getStory, updateStory } = useStories();

  const [loading, setLoading] = useState(true);
  const [storyTitle, setStoryTitle] = useState('');
  const [answers, setAnswers] = useState<Answers>({});
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadStoryData = React.useCallback(() => {
    try {
      const story = getStory(id as string);

      if (!story) {
        Alert.alert(
          'Story Not Found',
          'The story you are trying to edit could not be found.',
          [
            {
              text: 'Go Back',
              onPress: () => router.back(),
            },
          ]
        );
        return;
      }

      // Set the story title
      setStoryTitle(story.title);

      // Convert stored answers to AnswerData format
      if (story.answers) {
        const loadedAnswers: Answers = {};
        Object.entries(story.answers).forEach(([questionId, questionAnswer]) => {
          loadedAnswers[questionId] = {
            text: questionAnswer.answer || '',
            photoUri: questionAnswer.photoUris && questionAnswer.photoUris.length > 0
              ? questionAnswer.photoUris[0]
              : undefined,
          };
        });
        setAnswers(loadedAnswers);
      }
    } catch (error) {
      console.error('Error loading story data:', error);
      Alert.alert(
        'Error',
        'Failed to load story data. Please try again.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } finally {
      setLoading(false);
    }
  }, [id, getStory, router]);

  // Load story data on mount
  useEffect(() => {
    loadStoryData();
  }, [loadStoryData]);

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

      // Calculate progress based on answered questions
      const totalQuestions = STARTER_QUESTIONS.length;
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
            answer: answerData.text.trim(),
            photoUris: answerData.photoUri ? [answerData.photoUri] : undefined,
            answeredAt: now,
            lastModified: now,
          };
        }
      });

      // Update the story
      await updateStory(id as string, {
        title: storyTitle.trim(),
        subject: storyTitle.trim(),
        description: answeredCount > 0
          ? `${answeredCount} ${answeredCount === 1 ? 'answer' : 'answers'} recorded`
          : undefined,
        progress,
        answers: Object.keys(formattedAnswers).length > 0 ? formattedAnswers : undefined,
      });

      // Show success message and navigate back
      Alert.alert(
        'Story Updated!',
        `"${storyTitle}" has been updated with ${answeredCount} ${answeredCount === 1 ? 'answer' : 'answers'}${photoText}.`,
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primaryGreen} />
          <Text style={styles.loadingText}>Loading story...</Text>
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
            <Text style={styles.pageTitle}>Edit Story</Text>
            <Text style={styles.subtitle}>
              Update your story details and continue answering questions to
              preserve precious memories.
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

            {STARTER_QUESTIONS.map(question => (
              <ExpandableQuestion
                key={question.id}
                question={question}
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
            title={saving ? "Saving..." : "Save Changes"}
            onPress={handleSaveStory}
            disabled={!storyTitle.trim() || saving}
          />
          {saving && (
            <View style={styles.savingIndicator}>
              <ActivityIndicator size="small" color={Colors.primaryGreen} />
              <Text style={styles.savingText}>Updating your story...</Text>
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
});
