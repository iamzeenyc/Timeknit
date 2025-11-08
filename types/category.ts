/**
 * Question category types for Heritagelink app
 */

export interface QuestionCategory {
  id: string;
  title: string;
  description: string;
  icon: string; // Can be used for future icon implementation
  totalQuestions: number;
  answeredQuestions: number;
}

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  {
    id: 'early-life',
    title: 'Early Life & Childhood',
    description: 'Stories from their younger years and formative experiences',
    icon: 'child',
    totalQuestions: 15,
    answeredQuestions: 0,
  },
  {
    id: 'family',
    title: 'Family & Relationships',
    description: 'Connections with loved ones and important relationships',
    icon: 'heart',
    totalQuestions: 12,
    answeredQuestions: 0,
  },
  {
    id: 'career',
    title: 'Career & Achievements',
    description: 'Professional journey and life accomplishments',
    icon: 'star',
    totalQuestions: 10,
    answeredQuestions: 0,
  },
  {
    id: 'wisdom',
    title: 'Life Lessons & Wisdom',
    description: 'Valuable insights and advice for future generations',
    icon: 'book',
    totalQuestions: 8,
    answeredQuestions: 0,
  },
  {
    id: 'family-tree',
    title: 'Building the Family Tree',
    description: 'Ancestry, heritage, and family history',
    icon: 'tree',
    totalQuestions: 10,
    answeredQuestions: 0,
  },
];
