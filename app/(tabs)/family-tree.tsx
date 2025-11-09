/**
 * Family Tree Screen
 * Displays family members in a visual tree format with relationships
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
  Alert,
} from 'react-native';
import MemberCard from '@/components/MemberCard';
import AddMemberForm from '@/components/AddMemberForm';
import MemberMenuSheet from '@/components/MemberMenuSheet';
import RelationshipTypeSheet from '@/components/RelationshipTypeSheet';
import MemberSelectionScreen from '@/components/MemberSelectionScreen';
import FamilyTreeCanvas from '@/components/FamilyTreeCanvas';
import PrimaryButton from '@/components/PrimaryButton';
import {
  FamilyMember,
  FamilyMemberInput,
  Relationship,
  RelationshipType,
} from '@/types/familyMember';
import { calculateTreeLayout, calculateConnectingLines } from '@/utils/treeLayout';
import { Colors, Typography, Spacing, Shadows } from '@/constants/theme';

export default function FamilyTreeScreen() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showMemberMenu, setShowMemberMenu] = useState(false);
  const [showRelationshipTypeSheet, setShowRelationshipTypeSheet] = useState(false);
  const [showMemberSelection, setShowMemberSelection] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [selectedRelationshipType, setSelectedRelationshipType] =
    useState<RelationshipType | null>(null);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [pendingRelationshipFromId, setPendingRelationshipFromId] = useState<string | null>(null);

  const hasRelationships = relationships.length > 0;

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

    setMembers((prev) => [...prev, newMember]);
    setShowAddMemberModal(false);

    // If this is part of a relationship flow, create the relationship
    if (pendingRelationshipFromId && selectedRelationshipType) {
      handleCreateRelationship(pendingRelationshipFromId, newMember.id, selectedRelationshipType);
      setPendingRelationshipFromId(null);
      setSelectedRelationshipType(null);
    }
  };

  const handleUpdateMember = (memberInput: FamilyMemberInput) => {
    if (!editingMember) return;

    setMembers((prev) =>
      prev.map((m) =>
        m.id === editingMember.id
          ? {
              ...m,
              firstName: memberInput.firstName,
              lastName: memberInput.lastName,
              dateOfBirth: memberInput.dateOfBirth,
              photoUri: memberInput.photoUri,
              updatedAt: new Date(),
            }
          : m
      )
    );

    setShowAddMemberModal(false);
    setEditingMember(null);
  };

  const handleMemberPress = (member: FamilyMember) => {
    setSelectedMember(member);
    setShowMemberMenu(true);
  };

  const handleAddRelationship = () => {
    setShowMemberMenu(false);
    setShowRelationshipTypeSheet(true);
  };

  const handleSelectRelationshipType = (type: RelationshipType) => {
    setSelectedRelationshipType(type);
    setShowRelationshipTypeSheet(false);
    setShowMemberSelection(true);
  };

  const handleSelectMember = (member: FamilyMember) => {
    if (!selectedMember || !selectedRelationshipType) return;

    handleCreateRelationship(selectedMember.id, member.id, selectedRelationshipType);
    setShowMemberSelection(false);
    setSelectedRelationshipType(null);
  };

  const handleAddNewFromSelection = () => {
    if (!selectedMember || !selectedRelationshipType) return;

    setPendingRelationshipFromId(selectedMember.id);
    setShowMemberSelection(false);
    setShowAddMemberModal(true);
  };

  const handleCreateRelationship = (fromId: string, toId: string, type: RelationshipType) => {
    const newRelationship: Relationship = {
      id: Date.now().toString(),
      fromMemberId: fromId,
      toMemberId: toId,
      type,
      createdAt: new Date(),
    };

    setRelationships((prev) => [...prev, newRelationship]);

    // For spouse and sibling, create reciprocal relationship
    if (type === 'spouse' || type === 'sibling') {
      const reciprocalRelationship: Relationship = {
        id: (Date.now() + 1).toString(),
        fromMemberId: toId,
        toMemberId: fromId,
        type,
        createdAt: new Date(),
      };
      setRelationships((prev) => [...prev, reciprocalRelationship]);
    }
  };

  const handleEditDetails = () => {
    setEditingMember(selectedMember);
    setShowMemberMenu(false);
    setShowAddMemberModal(true);
  };

  const handleRemoveMember = () => {
    if (!selectedMember) return;

    Alert.alert(
      'Remove Person',
      `Are you sure you want to remove ${selectedMember.firstName} ${selectedMember.lastName} from the family tree?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // Remove member
            setMembers((prev) => prev.filter((m) => m.id !== selectedMember.id));
            // Remove all relationships involving this member
            setRelationships((prev) =>
              prev.filter(
                (r) => r.fromMemberId !== selectedMember.id && r.toMemberId !== selectedMember.id
              )
            );
            setShowMemberMenu(false);
            setSelectedMember(null);
          },
        },
      ]
    );
  };

  const handleRemoveRelationship = (relationshipId: string) => {
    // Find the relationship to determine if we need to remove reciprocal
    const relationship = relationships.find((r) => r.id === relationshipId);
    if (!relationship) return;

    // For spouse and sibling relationships, we need to remove both directions
    if (relationship.type === 'spouse' || relationship.type === 'sibling') {
      setRelationships((prev) =>
        prev.filter(
          (r) =>
            r.id !== relationshipId &&
            !(
              r.fromMemberId === relationship.toMemberId &&
              r.toMemberId === relationship.fromMemberId &&
              r.type === relationship.type
            )
        )
      );
    } else {
      // For parent/child, just remove the single relationship
      setRelationships((prev) => prev.filter((r) => r.id !== relationshipId));
    }
  };

  const handleStartFamilyTree = () => {
    setShowAddMemberModal(true);
  };

  const handleAddMoreMembers = () => {
    setShowAddMemberModal(true);
  };

  const handleCloseAddMemberModal = () => {
    setShowAddMemberModal(false);
    setEditingMember(null);
    setPendingRelationshipFromId(null);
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
        <PrimaryButton title="Start Your Family Tree" onPress={handleStartFamilyTree} />
      </View>
    </View>
  );

  const renderGridView = () => (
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
          <MemberCard member={item} onPress={() => handleMemberPress(item)} />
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

  const renderTreeView = () => {
    const nodes = calculateTreeLayout(members, relationships);
    const lines = calculateConnectingLines(nodes, relationships);

    return (
      <View style={styles.treeContainer}>
        <View style={styles.treeHeader}>
          <Text style={styles.title}>Family Tree</Text>
          <Text style={styles.subtitle}>
            {members.length} {members.length === 1 ? 'member' : 'members'} •{' '}
            {relationships.length} {relationships.length === 1 ? 'connection' : 'connections'}
          </Text>
          <Text style={styles.hint}>Pinch to zoom, drag to pan</Text>
        </View>

        <FamilyTreeCanvas nodes={nodes} lines={lines} onMemberPress={handleMemberPress} />

        <TouchableOpacity
          style={styles.fab}
          onPress={handleAddMoreMembers}
          activeOpacity={0.8}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={styles.container}>
        {members.length === 0
          ? renderEmptyState()
          : hasRelationships
          ? renderTreeView()
          : renderGridView()}

      <Modal
        visible={showAddMemberModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseAddMemberModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <AddMemberForm
            onSave={editingMember ? handleUpdateMember : handleAddMember}
            onCancel={handleCloseAddMemberModal}
            initialData={
              editingMember
                ? {
                    firstName: editingMember.firstName,
                    lastName: editingMember.lastName,
                    dateOfBirth: editingMember.dateOfBirth,
                    photoUri: editingMember.photoUri,
                  }
                : undefined
            }
            editingMemberId={editingMember?.id}
            allMembers={members}
            relationships={relationships}
            onRemoveRelationship={handleRemoveRelationship}
          />
        </SafeAreaView>
      </Modal>

      <MemberMenuSheet
        visible={showMemberMenu}
        member={selectedMember}
        onAddRelationship={handleAddRelationship}
        onEditDetails={handleEditDetails}
        onRemove={handleRemoveMember}
        onClose={() => setShowMemberMenu(false)}
      />

      <RelationshipTypeSheet
        visible={showRelationshipTypeSheet}
        onSelect={handleSelectRelationshipType}
        onClose={() => setShowRelationshipTypeSheet(false)}
      />

      <MemberSelectionScreen
        visible={showMemberSelection}
        members={members}
        excludeMemberId={selectedMember?.id || ''}
        relationshipType={selectedRelationshipType || 'parent'}
        onSelectMember={handleSelectMember}
        onAddNew={handleAddNewFromSelection}
        onClose={() => setShowMemberSelection(false)}
      />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: Colors.richWalnut,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    marginBottom: 65, // Tab bar height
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
  treeContainer: {
    flex: 1,
  },
  treeHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  hint: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    bottom: 85, // Tab bar height (65) + spacing (20)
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
