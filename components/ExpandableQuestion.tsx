/**
 * ExpandableQuestion Component
 * Displays a question that expands to show answer input with voice-to-text and photo attachment
 */

import React, { useState, useRef, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { StarterQuestion } from '@/types/question';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { transcribeAudio } from '@/services/newell';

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
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Stop and cleanup recording if active
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(console.error);
        recordingRef.current = null;
      }
      // Clear duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    };
  }, []);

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

  const startRecording = async () => {
    try {
      // Request microphone permissions
      const { status } = await Audio.requestPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Microphone Permission Required',
          'Please enable microphone access in your device settings to use voice input.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Configure audio mode for recording
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Start recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();

      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingDuration(0);

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      Alert.alert(
        'Recording Error',
        'Failed to start recording. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const stopRecording = async () => {
    try {
      if (!recordingRef.current) return;

      // Stop duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      // Stop recording
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setIsRecording(false);

      if (!uri) {
        Alert.alert('Recording Error', 'Failed to save recording.');
        return;
      }

      // Transcribe the audio
      await transcribeRecording(uri);
    } catch (error) {
      console.error('Error stopping recording:', error);
      Alert.alert(
        'Recording Error',
        'Failed to stop recording. Please try again.',
        [{ text: 'OK' }]
      );
      setIsRecording(false);
    }
  };

  const transcribeRecording = async (audioUri: string) => {
    try {
      console.log('[ExpandableQuestion] Starting transcription for:', audioUri);
      setIsTranscribing(true);

      // Send to Newell AI for transcription
      const transcription = await transcribeAudio(audioUri);

      // Update the answer field with transcribed text
      if (transcription) {
        console.log('[ExpandableQuestion] Transcription received, updating answer field');
        // Append to existing text if there is any
        const newText = answer ? `${answer}\n\n${transcription}` : transcription;
        onAnswerChange(newText);
      } else {
        console.warn('[ExpandableQuestion] Transcription was empty');
        Alert.alert(
          'Transcription Empty',
          'The transcription service returned no text. Please try speaking more clearly or check your recording.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('[ExpandableQuestion] Transcription error:', error);

      let errorMessage = 'Failed to transcribe audio. Please try again.';
      let errorDetails = '';

      if (error instanceof Error) {
        errorDetails = error.message;

        if (error.message.includes('Project validation failed')) {
          errorMessage = 'Authentication failed. Please check your app configuration.';
        } else if (error.message.includes('Invalid request') || error.message.includes('Validation error')) {
          errorMessage = 'The audio file format was not accepted. Please try recording again.';
        } else if (error.message.includes('Network request failed')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else if (error.message.includes('status 500')) {
          errorMessage = 'Server error. The transcription service is temporarily unavailable. Please try again later.';
        } else if (error.message.includes('HTML page instead of transcription')) {
          errorMessage = 'The transcription service returned an unexpected response. Please check the API configuration.';
        } else if (error.message.includes('Invalid JSON response')) {
          errorMessage = 'The transcription service returned an invalid response format. Please check the server logs.';
        }
      }

      console.error('[ExpandableQuestion] Showing error to user:', errorMessage);
      console.error('[ExpandableQuestion] Error details:', errorDetails);

      // Show user-friendly message without overwhelming technical details
      Alert.alert(
        'Transcription Error',
        errorMessage,
        [
          {
            text: 'View Details',
            onPress: () => {
              Alert.alert('Error Details', errorDetails, [{ text: 'OK' }]);
            },
            style: 'default'
          },
          { text: 'OK', style: 'cancel' }
        ]
      );
    } finally {
      setIsTranscribing(false);
      setRecordingDuration(0);
    }
  };

  const handleVoiceInput = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  const hasAnswer = answer && answer.trim().length > 0;
  const previewText = hasAnswer ? answer.split('\n')[0].substring(0, 80) + (answer.length > 80 ? '...' : '') : '';

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.questionButton,
          isExpanded && styles.questionButtonExpanded,
          hasAnswer && !isExpanded && styles.questionButtonAnswered,
        ]}
        onPress={toggleExpanded}
        activeOpacity={0.7}
      >
        <View style={styles.questionHeader}>
          <Text style={styles.questionNumber}>{question.order}</Text>
          <View style={styles.questionTextContainer}>
            <Text style={styles.questionText}>{question.question}</Text>
            {hasAnswer && !isExpanded && (
              <View style={styles.previewContainer}>
                {photoUri && (
                  <Image
                    source={{ uri: photoUri }}
                    style={styles.thumbnailPreview}
                  />
                )}
                <Text style={styles.previewText} numberOfLines={2}>
                  {previewText}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.headerRight}>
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

          {/* Transcription Status */}
          {isTranscribing && (
            <View style={styles.transcribingContainer}>
              <ActivityIndicator size="small" color={Colors.primaryGreen} />
              <Text style={styles.transcribingText}>
                Transcribing your recording...
              </Text>
            </View>
          )}

          {/* Recording Status */}
          {isRecording && (
            <View style={styles.recordingStatusContainer}>
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Recording</Text>
              </View>
              <Text style={styles.durationText}>
                {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')}
              </Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={handleAddPhoto}
              activeOpacity={0.7}
              disabled={isRecording || isTranscribing}
            >
              <Feather name="camera" size={18} color={Colors.richWalnut} />
              <Text style={styles.photoButtonText}>
                {photoUri ? 'Change Photo' : 'Add Photo'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.micButton,
                isRecording && styles.micButtonRecording,
                isTranscribing && styles.micButtonDisabled,
              ]}
              onPress={handleVoiceInput}
              activeOpacity={0.7}
              disabled={isTranscribing}
            >
              {isTranscribing ? (
                <ActivityIndicator size="small" color={Colors.cardBackground} />
              ) : (
                <>
                  <Feather
                    name="mic"
                    size={18}
                    color={Colors.cardBackground}
                  />
                  <Text style={styles.micText}>
                    {isRecording ? 'Stop' : 'Voice'}
                  </Text>
                </>
              )}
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
  questionButtonAnswered: {
    backgroundColor: Colors.background,
    borderColor: Colors.antiqueGold,
    borderWidth: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
  },
  questionNumber: {
    fontSize: Typography.body,
    fontWeight: Typography.bold,
    color: Colors.accentGold,
    marginRight: Spacing.md,
    minWidth: 24,
    paddingTop: 2,
  },
  questionTextContainer: {
    flex: 1,
  },
  questionText: {
    fontSize: Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: Spacing.xs,
  },
  previewContainer: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  thumbnailPreview: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.border,
  },
  previewText: {
    flex: 1,
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: Spacing.sm,
    paddingTop: 2,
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
  chevron: {
    fontSize: 24,
    color: Colors.richWalnut,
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
    backgroundColor: Colors.richWalnut,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
    gap: Spacing.sm,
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
    backgroundColor: Colors.richWalnut,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
    gap: Spacing.sm,
  },
  micButtonRecording: {
    backgroundColor: '#DC2626', // Red color for recording
  },
  micButtonDisabled: {
    backgroundColor: Colors.border,
    opacity: 0.6,
  },
  micText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
  transcribingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryGreen,
  },
  transcribingText: {
    marginLeft: Spacing.sm,
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  recordingStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEE2E2', // Light red background
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#DC2626',
    marginRight: Spacing.sm,
  },
  recordingText: {
    fontSize: Typography.body,
    color: '#DC2626',
    fontWeight: Typography.semibold,
  },
  durationText: {
    fontSize: Typography.body,
    color: '#DC2626',
    fontWeight: Typography.bold,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
});
