/**
 * MemberMenuSheet Component
 * Bottom sheet menu for member actions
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
import { FamilyMember } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

interface MemberMenuSheetProps {
  visible: boolean;
  member: FamilyMember | null;
  onAddRelationship: () => void;
  onEditDetails: () => void;
  onRemove: () => void;
  onClose: () => void;
}

export default function MemberMenuSheet({
  visible,
  member,
  onAddRelationship,
  onEditDetails,
  onRemove,
  onClose,
}: MemberMenuSheetProps) {
  if (!member) return null;

  const fullName = `${member.firstName} ${member.lastName}`;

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

            <Text style={styles.title}>{fullName}</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={onAddRelationship}
              activeOpacity={0.7}
            >
              <Text style={styles.menuIcon}>🔗</Text>
              <Text style={styles.menuText}>Add Relationship</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={onEditDetails}
              activeOpacity={0.7}
            >
              <Text style={styles.menuIcon}>✏️</Text>
              <Text style={styles.menuText}>View/Edit Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={onRemove}
              activeOpacity={0.7}
            >
              <Text style={styles.menuIcon}>🗑️</Text>
              <Text style={[styles.menuText, styles.menuTextDanger]}>
                Remove Person
              </Text>
            </TouchableOpacity>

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
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background,
  },
  menuItemDanger: {
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
  },
  menuIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  menuText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    flex: 1,
  },
  menuTextDanger: {
    color: '#dc3545',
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
