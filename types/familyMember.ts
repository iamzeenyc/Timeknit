/**
 * Family member types for Heritagelink app
 */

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
