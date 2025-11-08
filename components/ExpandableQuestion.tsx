/**
 * ExpandableQuestion Component
 * Displays a question that expands to show answer input with voice-to-text and photo attachment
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
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StarterQuestion } from '@/types/question';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface ExpandableQuestionProps {
  question: StarterQuestion;
  answer: string;
  photoUri?: string;
  onAnswerChange: (answer: string) => void;
  onPhotoChange: (uri: string | undefined) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function ExpandableQuestion({
  question,
  answer,
  photoUri,
  onAnswerChange,
  onPhotoChange,
  isExpanded,
  onToggle,
}: ExpandableQuestionProps) {
  const [isListening, setIsListening] = useState(false);

  const requestPermissions = async () => {
    // Request camera permissions
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    // Request media library permissions
    const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    return {
      camera: cameraPermission.status === 'granted',
      media: mediaPermission.status === 'granted',
    };
  };

  const handleAddPhoto = () => {
    Alert.alert(
      'Add Photo',
      'Choose a photo source',
      [
        {
          text: 'Take Photo',
          onPress: handleTakePhoto,
        },
        {
          text: 'Choose from Gallery',
          onPress: handleChooseFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const handleTakePhoto = async () => {
    try {
      const permissions = await requestPermissions();

      if (!permissions.camera) {
        Alert.alert(
          'Permission Required',
          'Camera access is needed to take photos. Please enable it in your device settings.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handleChooseFromGallery = async () => {
    try {
      const permissions = await requestPermissions();

      if (!permissions.media) {
        Alert.alert(
          'Permission Required',
          'Photo library access is needed to choose photos. Please enable it in your device settings.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onPhotoChange(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error choosing photo:', error);
      Alert.alert('Error', 'Failed to choose photo. Please try again.');
    }
  };

  const handleRemovePhoto = () => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onPhotoChange(undefined),
        },
      ]
    );
  };

  const handleVoiceInput = async () => {
    try {
      // Check if speech recognition is available
      if (Platform.OS === 'web') {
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
          <View style={styles.headerRight}>
            {photoUri && !isExpanded && (
              <View style={styles.photoIndicator}>
                <Text style={styles.photoIndicatorText}>📷</Text>
              </View>
            )}
            <Text style={styles.chevron}>{isExpanded ? '−' : '+'}</Text>
          </View>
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

          {photoUri && (
            <View style={styles.photoPreviewContainer}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              <TouchableOpacity
                style={styles.removePhotoButton}
                onPress={handleRemovePhoto}
                activeOpacity={0.7}
              >
                <Text style={styles.removePhotoText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={handleAddPhoto}
              activeOpacity={0.7}
            >
              <Text style={styles.photoIcon}>📷</Text>
              <Text style={styles.photoButtonText}>
                {photoUri ? 'Change Photo' : 'Add Photo'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.micButton, isListening && styles.micButtonActive]}
              onPress={handleVoiceInput}
              activeOpacity={0.7}
            >
              <Text style={styles.micIcon}>🎤</Text>
              <Text style={styles.micText}>
                {isListening ? 'Stop' : 'Voice'}
              </Text>
            </TouchableOpacity>
          </View>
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: Spacing.sm,
  },
  photoIndicator: {
    backgroundColor: Colors.accentGold,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  photoIndicatorText: {
    fontSize: 14,
  },
  chevron: {
    fontSize: 24,
    color: Colors.primaryGreen,
    fontWeight: Typography.bold,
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
  photoPreviewContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.border,
  },
  removePhotoButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePhotoText: {
    color: Colors.cardBackground,
    fontSize: 20,
    fontWeight: Typography.bold,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentGold,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
  },
  photoIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  photoButtonText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
  micButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryGreen,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
  },
  micButtonActive: {
    backgroundColor: Colors.primaryGreen,
    opacity: 0.8,
  },
  micIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  micText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
});
