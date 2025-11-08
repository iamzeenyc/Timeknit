/**
 * Story project types for Heritagelink app
 */

export interface StoryProject {
  id: string;
  title: string;
  subject: string; // e.g., "Grandma Jean", "Uncle Robert"
  description?: string;
  createdAt: Date;
  lastModified: Date;
  progress: number; // 0-100, percentage of completion
  imageUrl?: string; // Profile or cover image
}

export interface StoryEntry {
  id: string;
  projectId: string;
  content: string;
  recordedAt: Date;
  audioUrl?: string;
  images?: string[];
}
