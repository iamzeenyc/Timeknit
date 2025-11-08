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
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Begin your story with these foundational questions',
    icon: 'star',
    totalQuestions: 10,
    answeredQuestions: 0,
  },
  {
    id: 'early-life',
    title: 'Early Life & Childhood',
    description: 'Stories from their younger years and formative experiences',
    icon: 'child',
    totalQuestions: 8,
    answeredQuestions: 0,
  },
  {
    id: 'family',
    title: 'Family & Relationships',
    description: 'Connections with loved ones and important relationships',
    icon: 'heart',
    totalQuestions: 7,
    answeredQuestions: 0,
  },
  {
    id: 'career',
    title: 'Career & Achievements',
    description: 'Professional journey and life accomplishments',
    icon: 'briefcase',
    totalQuestions: 7,
    answeredQuestions: 0,
  },
  {
    id: 'wisdom',
    title: 'Life Lessons & Wisdom',
    description: 'Valuable insights and advice for future generations',
    icon: 'book',
    totalQuestions: 7,
    answeredQuestions: 0,
  },
];
