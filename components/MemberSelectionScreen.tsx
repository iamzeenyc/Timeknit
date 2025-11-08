/**
 * MemberSelectionScreen Component
 * Screen for selecting an existing member or adding a new one
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import { FamilyMember, RelationshipType } from '@/types/familyMember';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

interface MemberSelectionScreenProps {
  visible: boolean;
  members: FamilyMember[];
  excludeMemberId: string;
  relationshipType: RelationshipType;
  onSelectMember: (member: FamilyMember) => void;
  onAddNew: () => void;
  onClose: () => void;
}

export default function MemberSelectionScreen({
  visible,
  members,
  excludeMemberId,
  relationshipType,
  onSelectMember,
  onAddNew,
  onClose,
}: MemberSelectionScreenProps) {
  const availableMembers = members.filter((m) => m.id !== excludeMemberId);

  const getRelationshipLabel = () => {
    switch (relationshipType) {
      case 'parent':
        return 'Select Parent';
      case 'spouse':
        return 'Select Spouse';
      case 'child':
        return 'Select Child';
      case 'sibling':
        return 'Select Sibling';
      default:
        return 'Select Person';
    }
  };

  const renderMemberItem = ({ item }: { item: FamilyMember }) => {
    const fullName = `${item.firstName} ${item.lastName}`;
    const initials = `${item.firstName.charAt(0)}${item.lastName.charAt(0)}`;

    return (
      <TouchableOpacity
        style={styles.memberItem}
        onPress={() => onSelectMember(item)}
        activeOpacity={0.7}
      >
        <View style={styles.photoContainer}>
          {item.photoUri ? (
            <Image source={{ uri: item.photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.initials}>{initials}</Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{getRelationshipLabel()}</Text>
          <Text style={styles.subtitle}>
            Choose an existing person or add a new one
          </Text>

          <TouchableOpacity
            style={styles.addNewButton}
            onPress={onAddNew}
            activeOpacity={0.7}
          >
            <Text style={styles.addNewIcon}>+</Text>
            <Text style={styles.addNewText}>Add New Person</Text>
          </TouchableOpacity>

          {availableMembers.length > 0 ? (
            <FlatList
              data={availableMembers}
              keyExtractor={(item) => item.id}
              renderItem={renderMemberItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No other family members added yet.{'\n'}
                Tap &quot;Add New Person&quot; to get started.
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    paddingVertical: Spacing.sm,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.primaryGreen,
    fontWeight: Typography.semibold,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  addNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  addNewIcon: {
    fontSize: 24,
    color: Colors.cardBackground,
    marginRight: Spacing.sm,
    fontWeight: Typography.bold,
  },
  addNewText: {
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.cardBackground,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  photoContainer: {
    marginRight: Spacing.md,
  },
  photo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.border,
  },
  photoPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: Typography.body,
    fontWeight: Typography.bold,
    color: Colors.cardBackground,
  },
  name: {
    flex: 1,
    fontSize: Typography.body,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  chevron: {
    fontSize: 24,
    color: Colors.primaryGreen,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
