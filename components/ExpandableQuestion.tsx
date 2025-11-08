/**
 * ExpandableQuestion Component
 * Displays a question that expands to show answer input with voice-to-text
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
} from 'react-native';
import { StarterQuestion } from '@/types/question';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface ExpandableQuestionProps {
  question: StarterQuestion;
  answer: string;
  onAnswerChange: (answer: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function ExpandableQuestion({
  question,
  answer,
  onAnswerChange,
  isExpanded,
  onToggle,
}: ExpandableQuestionProps) {
  const [isListening, setIsListening] = useState(false);

  const handleVoiceInput = async () => {
    try {
      // Check if speech recognition is available
      if (Platform.OS === 'web') {
        // For web, we'd need to use Web Speech API
        Alert.alert(
          'Voice Input',
          'Voice input is not supported on web. Please use the mobile app.'
        );
        return;
      }

      // Toggle listening state
      setIsListening(!isListening);

      // Note: Expo doesn't have built-in speech-to-text
      // This is a placeholder that shows the UI state
      // In production, you'd use expo-speech-recognition or a native module

      // For now, we'll show a message to indicate the feature
      if (!isListening) {
        Alert.alert(
          'Voice Input',
          'Voice input would activate here.\n\n' +
          'In production, this would use the device\'s native speech recognition.\n\n' +
          'For now, please type your answer.'
        );
        setIsListening(false);
      }
    } catch (error) {
      console.error('Voice input error:', error);
      setIsListening(false);
    }
  };

  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.questionButton, isExpanded && styles.questionButtonExpanded]}
        onPress={toggleExpanded}
        activeOpacity={0.7}
      >
        <View style={styles.questionHeader}>
          <Text style={styles.questionNumber}>{question.order}</Text>
          <Text style={styles.questionText}>{question.question}</Text>
          <Text style={styles.chevron}>{isExpanded ? '−' : '+'}</Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.answerSection}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your answer here..."
            placeholderTextColor={Colors.textSecondary}
            value={answer}
            onChangeText={onAnswerChange}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.micButton, isListening && styles.micButtonActive]}
            onPress={handleVoiceInput}
            activeOpacity={0.7}
          >
            <Text style={styles.micIcon}>🎤</Text>
            <Text style={styles.micText}>
              {isListening ? 'Stop Recording' : 'Voice Input'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  questionButton: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  questionButtonExpanded: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  questionNumber: {
    fontSize: Typography.body,
    fontWeight: Typography.bold,
    color: Colors.accentGold,
    marginRight: Spacing.md,
    minWidth: 24,
  },
  questionText: {
    flex: 1,
    fontSize: Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  chevron: {
    fontSize: 24,
    color: Colors.primaryGreen,
    fontWeight: Typography.bold,
    marginLeft: Spacing.sm,
    minWidth: 24,
    textAlign: 'center',
  },
  answerSection: {
    backgroundColor: Colors.cardBackground,
    borderBottomLeftRadius: BorderRadius.md,
    borderBottomRightRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopWidth: 0,
    padding: Spacing.md,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textPrimary,
    minHeight: 100,
    marginBottom: Spacing.md,
  },
  micButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryGreen,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
  },
  micButtonActive: {
    backgroundColor: Colors.accentGold,
  },
  micIcon: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  micText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
});
