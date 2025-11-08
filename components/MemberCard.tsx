/**
 * MemberCard Component
 * Displays a family member card with photo and name
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { FamilyMember } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/constants/theme';

interface MemberCardProps {
  member: FamilyMember;
  onPress?: () => void;
}

export default function MemberCard({ member, onPress }: MemberCardProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.photoContainer}>
        {member.photoUri ? (
          <Image source={{ uri: member.photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.placeholderPhoto}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {fullName}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
    width: 140,
    margin: Spacing.sm,
  },
  photoContainer: {
    marginBottom: Spacing.md,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.border,
  },
  placeholderPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: Typography.heading2,
    fontWeight: Typography.bold,
    color: Colors.cardBackground,
  },
  name: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
