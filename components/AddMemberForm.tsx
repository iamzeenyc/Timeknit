/**
 * AddMemberForm Component
 * Form for adding a new family member
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { FamilyMemberInput } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import PrimaryButton from './PrimaryButton';

interface AddMemberFormProps {
  onSave: (member: FamilyMemberInput) => void;
  onCancel: () => void;
  initialData?: FamilyMemberInput;
}

export default function AddMemberForm({ onSave, onCancel, initialData }: AddMemberFormProps) {
  const [firstName, setFirstName] = useState(initialData?.firstName || '');
  const [lastName, setLastName] = useState(initialData?.lastName || '');
  const [dateOfBirthText, setDateOfBirthText] = useState(
    initialData?.dateOfBirth
      ? (() => {
          const date = initialData.dateOfBirth;
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const year = date.getFullYear();
          return `${month}-${day}-${year}`;
        })()
      : ''
  );
  const [photoUri, setPhotoUri] = useState<string | undefined>(initialData?.photoUri);

  const requestPermissions = async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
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
          'Camera access is needed to take photos.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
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
          'Photo library access is needed to choose photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error choosing photo:', error);
      Alert.alert('Error', 'Failed to choose photo. Please try again.');
    }
  };

  const parseDateOfBirth = (dateText: string): Date | undefined => {
    if (!dateText.trim()) return undefined;

    // Parse MM-DD-YYYY format
    const parts = dateText.split('-');
    if (parts.length !== 3) return undefined;

    const month = parseInt(parts[0], 10);
    const day = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    // Create date (month is 0-indexed in JavaScript Date)
    const date = new Date(year, month - 1, day);

    // Check if date is valid by verifying the components match
    if (
      isNaN(date.getTime()) ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date.getFullYear() !== year
    ) {
      return undefined;
    }

    return date;
  };

  const handleSave = () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert(
        'Missing Information',
        'Please enter both first and last name.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Validate date format if provided
    if (dateOfBirthText.trim()) {
      const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
      if (!dateRegex.test(dateOfBirthText)) {
        Alert.alert(
          'Invalid Date Format',
          'Please enter the date in MM-DD-YYYY format (e.g., 01-15-1990).',
          [{ text: 'OK' }]
        );
        return;
      }

      const parsedDate = parseDateOfBirth(dateOfBirthText);
      if (!parsedDate) {
        Alert.alert(
          'Invalid Date',
          'Please enter a valid date.',
          [{ text: 'OK' }]
        );
        return;
      }
    }

    onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dateOfBirth: parseDateOfBirth(dateOfBirthText),
      photoUri,
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.title}>Add Family Member</Text>

        {/* Photo Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Profile Photo</Text>
          <TouchableOpacity
            style={styles.photoButton}
            onPress={handleAddPhoto}
            activeOpacity={0.7}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Feather name="camera" size={32} color={Colors.richWalnut} />
                <Text style={styles.photoPlaceholderText}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* First Name */}
        <View style={styles.section}>
          <Text style={styles.label}>First Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter first name"
            placeholderTextColor={Colors.textSecondary}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>

        {/* Last Name */}
        <View style={styles.section}>
          <Text style={styles.label}>Last Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter last name"
            placeholderTextColor={Colors.textSecondary}
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>

        {/* Date of Birth */}
        <View style={styles.section}>
          <Text style={styles.label}>Date of Birth</Text>
          <TextInput
            style={styles.input}
            placeholder="MM-DD-YYYY"
            placeholderTextColor={Colors.textSecondary}
            value={dateOfBirthText}
            onChangeText={(text) => {
              // Remove all non-numeric characters
              const numericOnly = text.replace(/[^0-9]/g, '');

              // Auto-format as MM-DD-YYYY
              let formatted = numericOnly;
              if (numericOnly.length >= 2) {
                formatted = numericOnly.slice(0, 2);
                if (numericOnly.length >= 4) {
                  formatted += '-' + numericOnly.slice(2, 4);
                  if (numericOnly.length >= 5) {
                    formatted += '-' + numericOnly.slice(4, 8);
                  }
                } else if (numericOnly.length > 2) {
                  formatted += '-' + numericOnly.slice(2);
                }
              }

              setDateOfBirthText(formatted);
            }}
            keyboardType="numeric"
            returnKeyType="done"
            maxLength={10}
          />
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <View style={styles.buttonSpacer} />

          <View style={{ flex: 1 }}>
            <PrimaryButton
              title="Save"
              onPress={handleSave}
              disabled={!firstName.trim() || !lastName.trim()}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  photoButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.border,
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.richWalnut,
    borderStyle: 'dashed',
    gap: Spacing.sm,
  },
  photoPlaceholderText: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
  },
  input: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textPrimary,
    minHeight: 56,
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  buttonSpacer: {
    width: Spacing.md,
  },
});
