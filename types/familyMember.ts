/**
 * Family member types for Heritagelink app
 */

export type RelationshipType = 'parent' | 'spouse' | 'child' | 'sibling';

export interface Relationship {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  type: RelationshipType;
  createdAt: Date;
}

export interface FamilyMember {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date;
  photoUri?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FamilyMemberInput {
  firstName: string;
  lastName: string;
  dateOfBirth?: Date;
  photoUri?: string;
}

export interface TreeNode {
  member: FamilyMember;
  x: number;
  y: number;
  level: number;
}
