/**
 * Family Tree Screen
 * Displays family members in a visual tree format
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Modal,
} from 'react-native';
import MemberCard from '@/components/MemberCard';
import AddMemberForm from '@/components/AddMemberForm';
import PrimaryButton from '@/components/PrimaryButton';
import { FamilyMember, FamilyMemberInput } from '@/types/familyMember';
import { Colors, Typography, Spacing, Shadows } from '@/constants/theme';

export default function FamilyTreeScreen() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  const handleAddMember = (memberInput: FamilyMemberInput) => {
    const newMember: FamilyMember = {
      id: Date.now().toString(),
      firstName: memberInput.firstName,
      lastName: memberInput.lastName,
      dateOfBirth: memberInput.dateOfBirth,
      photoUri: memberInput.photoUri,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setMembers(prev => [...prev, newMember]);
    setShowAddMemberModal(false);
  };

  const handleStartFamilyTree = () => {
    setShowAddMemberModal(true);
  };

  const handleAddMoreMembers = () => {
    setShowAddMemberModal(true);
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🌳</Text>
      <Text style={styles.emptyTitle}>Start Your Family Tree</Text>
      <Text style={styles.emptySubtitle}>
        Begin preserving your family&apos;s legacy by adding the first member of
        your family tree. Connect generations and keep memories alive.
      </Text>
      <View style={styles.emptyButtonContainer}>
        <PrimaryButton
          title="Start Your Family Tree"
          onPress={handleStartFamilyTree}
        />
      </View>
    </View>
  );

  const renderPopulatedState = () => (
    <View style={styles.populatedContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Family Tree</Text>
        <Text style={styles.subtitle}>
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </Text>
      </View>

      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <MemberCard member={item} />
        )}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddMoreMembers}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {members.length === 0 ? renderEmptyState() : renderPopulatedState()}

      <Modal
        visible={showAddMemberModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddMemberModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <AddMemberForm
            onSave={handleAddMember}
            onCancel={() => setShowAddMemberModal(false)}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  emptyButtonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  populatedContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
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
  },
  gridContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'flex-start',
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.lg,
    right: Spacing.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.button,
  },
  fabIcon: {
    fontSize: 32,
    color: Colors.cardBackground,
    fontWeight: Typography.bold,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
