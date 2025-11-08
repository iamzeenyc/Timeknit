/**
 * Story project types for Heritagelink app
 */

export interface QuestionAnswer {
  questionId: string;
  categoryId?: string;
  answer: string;
  photoUris?: string[];
  audioUrl?: string;
  answeredAt: Date;
  lastModified: Date;
}

export interface StoryProject {
  id: string;
  title: string;
  subject: string; // e.g., "Grandma Jean", "Uncle Robert"
  description?: string;
  createdAt: Date;
  lastModified: Date;
  progress: number; // 0-100, percentage of completion
  imageUrl?: string; // Profile or cover image
  answers?: { [questionId: string]: QuestionAnswer }; // Map of question ID to answer
}

export interface StoryEntry {
  id: string;
  projectId: string;
  content: string;
  recordedAt: Date;
  audioUrl?: string;
  images?: string[];
}
