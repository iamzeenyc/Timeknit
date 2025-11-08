/**
 * RelationshipTypeSheet Component
 * Bottom sheet for selecting relationship type
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import { RelationshipType } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

interface RelationshipTypeSheetProps {
  visible: boolean;
  onSelect: (type: RelationshipType) => void;
  onClose: () => void;
}

const RELATIONSHIP_OPTIONS: {
  type: RelationshipType;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    type: 'parent',
    label: 'Add Parent',
    icon: '👪',
    description: 'Add a mother or father',
  },
  {
    type: 'spouse',
    label: 'Add Spouse',
    icon: '💑',
    description: 'Add a husband or wife',
  },
  {
    type: 'child',
    label: 'Add Child',
    icon: '👶',
    description: 'Add a son or daughter',
  },
  {
    type: 'sibling',
    label: 'Add Sibling',
    icon: '👫',
    description: 'Add a brother or sister',
  },
];

export default function RelationshipTypeSheet({
  visible,
  onSelect,
  onClose,
}: RelationshipTypeSheetProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <Text style={styles.title}>Choose Relationship Type</Text>
            <Text style={styles.subtitle}>
              Select how this person is related
            </Text>

            {RELATIONSHIP_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.type}
                style={styles.optionItem}
                onPress={() => onSelect(option.type)}
                activeOpacity={0.7}
              >
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <View style={styles.optionContent}>
                  <Text style={styles.optionLabel}>{option.label}</Text>
                  <Text style={styles.optionDescription}>
                    {option.description}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  safeArea: {
    backgroundColor: 'transparent',
  },
  sheet: {
    backgroundColor: Colors.cardBackground,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.heading2,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background,
  },
  optionIcon: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  optionDescription: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
  chevron: {
    fontSize: 24,
    color: Colors.primaryGreen,
    marginLeft: Spacing.sm,
  },
  cancelButton: {
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
});
