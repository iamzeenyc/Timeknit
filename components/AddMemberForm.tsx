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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { FamilyMember, FamilyMemberInput, Relationship } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import PrimaryButton from './PrimaryButton';

interface AddMemberFormProps {
  onSave: (member: FamilyMemberInput) => void;
  onCancel: () => void;
  initialData?: FamilyMemberInput;
  editingMemberId?: string;
  allMembers?: FamilyMember[];
  relationships?: Relationship[];
  onRemoveRelationship?: (relationshipId: string) => void;
}

export default function AddMemberForm({
  onSave,
  onCancel,
  initialData,
  editingMemberId,
  allMembers = [],
  relationships = [],
  onRemoveRelationship,
}: AddMemberFormProps) {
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

  // Get relationships for the current member
  const getMemberRelationships = () => {
    if (!editingMemberId) return { parents: [], spouses: [], children: [], siblings: [] };

    const parents: { id: string; member: FamilyMember }[] = [];
    const spouses: { id: string; member: FamilyMember }[] = [];
    const children: { id: string; member: FamilyMember }[] = [];
    const siblings: { id: string; member: FamilyMember }[] = [];

    relationships.forEach((rel) => {
      if (rel.fromMemberId === editingMemberId) {
        const relatedMember = allMembers.find((m) => m.id === rel.toMemberId);
        if (!relatedMember) return;

        switch (rel.type) {
          case 'parent':
            parents.push({ id: rel.id, member: relatedMember });
            break;
          case 'spouse':
            spouses.push({ id: rel.id, member: relatedMember });
            break;
          case 'child':
            children.push({ id: rel.id, member: relatedMember });
            break;
          case 'sibling':
            siblings.push({ id: rel.id, member: relatedMember });
            break;
        }
      }
    });

    return { parents, spouses, children, siblings };
  };

  const memberRelationships = getMemberRelationships();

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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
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

        {/* Relationships Section (only in edit mode) */}
        {editingMemberId && onRemoveRelationship && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Relationships</Text>

            {/* Parents */}
            {memberRelationships.parents.length > 0 && (
              <View style={styles.relationshipGroup}>
                <Text style={styles.relationshipGroupLabel}>Parents</Text>
                {memberRelationships.parents.map((rel) => (
                  <View key={rel.id} style={styles.relationshipItem}>
                    <Text style={styles.relationshipName}>
                      {rel.member.firstName} {rel.member.lastName}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => {
                        Alert.alert(
                          'Remove Relationship',
                          `Remove ${rel.member.firstName} ${rel.member.lastName} as parent?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => onRemoveRelationship(rel.id),
                            },
                          ]
                        );
                      }}
                    >
                      <Feather name="x" size={20} color={Colors.richWalnut} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Spouses */}
            {memberRelationships.spouses.length > 0 && (
              <View style={styles.relationshipGroup}>
                <Text style={styles.relationshipGroupLabel}>Spouse(s)</Text>
                {memberRelationships.spouses.map((rel) => (
                  <View key={rel.id} style={styles.relationshipItem}>
                    <Text style={styles.relationshipName}>
                      {rel.member.firstName} {rel.member.lastName}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => {
                        Alert.alert(
                          'Remove Relationship',
                          `Remove ${rel.member.firstName} ${rel.member.lastName} as spouse?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => onRemoveRelationship(rel.id),
                            },
                          ]
                        );
                      }}
                    >
                      <Feather name="x" size={20} color={Colors.richWalnut} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Children */}
            {memberRelationships.children.length > 0 && (
              <View style={styles.relationshipGroup}>
                <Text style={styles.relationshipGroupLabel}>Children</Text>
                {memberRelationships.children.map((rel) => (
                  <View key={rel.id} style={styles.relationshipItem}>
                    <Text style={styles.relationshipName}>
                      {rel.member.firstName} {rel.member.lastName}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => {
                        Alert.alert(
                          'Remove Relationship',
                          `Remove ${rel.member.firstName} ${rel.member.lastName} as child?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => onRemoveRelationship(rel.id),
                            },
                          ]
                        );
                      }}
                    >
                      <Feather name="x" size={20} color={Colors.richWalnut} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Siblings */}
            {memberRelationships.siblings.length > 0 && (
              <View style={styles.relationshipGroup}>
                <Text style={styles.relationshipGroupLabel}>Siblings</Text>
                {memberRelationships.siblings.map((rel) => (
                  <View key={rel.id} style={styles.relationshipItem}>
                    <Text style={styles.relationshipName}>
                      {rel.member.firstName} {rel.member.lastName}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => {
                        Alert.alert(
                          'Remove Relationship',
                          `Remove ${rel.member.firstName} ${rel.member.lastName} as sibling?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: () => onRemoveRelationship(rel.id),
                            },
                          ]
                        );
                      }}
                    >
                      <Feather name="x" size={20} color={Colors.richWalnut} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {memberRelationships.parents.length === 0 &&
              memberRelationships.spouses.length === 0 &&
              memberRelationships.children.length === 0 &&
              memberRelationships.siblings.length === 0 && (
                <Text style={styles.noRelationships}>
                  No relationships yet. Tap &quot;Add Relationship&quot; from the menu to connect this person.
                </Text>
              )}
          </View>
        )}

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xxl,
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
  sectionTitle: {
    fontSize: Typography.heading3,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.md,
  },
  relationshipGroup: {
    marginBottom: Spacing.md,
  },
  relationshipGroupLabel: {
    fontSize: Typography.caption,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  relationshipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  relationshipName: {
    fontSize: Typography.body,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
    flex: 1,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noRelationships: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: Spacing.md,
  },
});
