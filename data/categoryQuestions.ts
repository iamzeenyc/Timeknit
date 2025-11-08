/**
 * Category Questions Data
 * Contains all questions for each category in the app
 */

export interface CategoryQuestion {
  id: string;
  categoryId: string;
  question: string;
  order: number;
}

// Getting Started (Original Starter Questions)
export const GETTING_STARTED_QUESTIONS: CategoryQuestion[] = [
  {
    id: 'getting-started-1',
    categoryId: 'getting-started',
    question: 'What is your earliest childhood memory?',
    order: 1,
  },
  {
    id: 'getting-started-2',
    categoryId: 'getting-started',
    question: 'Describe the house you grew up in.',
    order: 2,
  },
  {
    id: 'getting-started-3',
    categoryId: 'getting-started',
    question: 'Who were your best friends as a child?',
    order: 3,
  },
  {
    id: 'getting-started-4',
    categoryId: 'getting-started',
    question: 'What was school like for you?',
    order: 4,
  },
  {
    id: 'getting-started-5',
    categoryId: 'getting-started',
    question: 'Tell me about your parents.',
    order: 5,
  },
  {
    id: 'getting-started-6',
    categoryId: 'getting-started',
    question: 'What was a favorite family tradition when you were young?',
    order: 6,
  },
  {
    id: 'getting-started-7',
    categoryId: 'getting-started',
    question: 'What did you want to be when you grew up?',
    order: 7,
  },
  {
    id: 'getting-started-8',
    categoryId: 'getting-started',
    question: 'How did you meet your spouse/partner?',
    order: 8,
  },
  {
    id: 'getting-started-9',
    categoryId: 'getting-started',
    question: 'Tell me about your wedding day.',
    order: 9,
  },
  {
    id: 'getting-started-10',
    categoryId: 'getting-started',
    question: 'What was it like becoming a parent for the first time?',
    order: 10,
  },
];

// Early Life & Childhood
export const EARLY_LIFE_QUESTIONS: CategoryQuestion[] = [
  {
    id: 'early-life-1',
    categoryId: 'early-life',
    question: 'What was your favorite game to play as a child?',
    order: 1,
  },
  {
    id: 'early-life-2',
    categoryId: 'early-life',
    question: 'Describe a memorable family vacation from your childhood.',
    order: 2,
  },
  {
    id: 'early-life-3',
    categoryId: 'early-life',
    question: 'What was your relationship with your siblings like growing up?',
    order: 3,
  },
  {
    id: 'early-life-4',
    categoryId: 'early-life',
    question: 'Who was your role model when you were young?',
    order: 4,
  },
  {
    id: 'early-life-5',
    categoryId: 'early-life',
    question: 'What is a favorite meal you remember from your childhood?',
    order: 5,
  },
  {
    id: 'early-life-6',
    categoryId: 'early-life',
    question: 'Did you have any pets? Tell me about them.',
    order: 6,
  },
  {
    id: 'early-life-7',
    categoryId: 'early-life',
    question: 'What was your proudest moment as a child?',
    order: 7,
  },
  {
    id: 'early-life-8',
    categoryId: 'early-life',
    question: 'What is something you got in trouble for?',
    order: 8,
  },
];

// Family & Relationships
export const FAMILY_QUESTIONS: CategoryQuestion[] = [
  {
    id: 'family-1',
    categoryId: 'family',
    question: 'What qualities do you value most in a friendship?',
    order: 1,
  },
  {
    id: 'family-2',
    categoryId: 'family',
    question: 'Tell me about a person who had a significant impact on your life.',
    order: 2,
  },
  {
    id: 'family-3',
    categoryId: 'family',
    question: 'What is your best piece of marriage or relationship advice?',
    order: 3,
  },
  {
    id: 'family-4',
    categoryId: 'family',
    question: 'How has your definition of "family" changed over your lifetime?',
    order: 4,
  },
  {
    id: 'family-5',
    categoryId: 'family',
    question: "What's a favorite memory you have of your grandparents?",
    order: 5,
  },
  {
    id: 'family-6',
    categoryId: 'family',
    question: 'Describe a time when a friend was there for you.',
    order: 6,
  },
  {
    id: 'family-7',
    categoryId: 'family',
    question: 'What traditions do you hope your family continues?',
    order: 7,
  },
];

// Career & Achievements
export const CAREER_QUESTIONS: CategoryQuestion[] = [
  {
    id: 'career-1',
    categoryId: 'career',
    question: 'What was your very first job?',
    order: 1,
  },
  {
    id: 'career-2',
    categoryId: 'career',
    question: 'What career path did you choose and why?',
    order: 2,
  },
  {
    id: 'career-3',
    categoryId: 'career',
    question: 'What is the biggest challenge you overcame in your career?',
    order: 3,
  },
  {
    id: 'career-4',
    categoryId: 'career',
    question: 'Did you have a mentor? What did they teach you?',
    order: 4,
  },
  {
    id: 'career-5',
    categoryId: 'career',
    question: 'What professional achievement are you most proud of?',
    order: 5,
  },
  {
    id: 'career-6',
    categoryId: 'career',
    question: 'If you could have had any other career, what would it have been?',
    order: 6,
  },
  {
    id: 'career-7',
    categoryId: 'career',
    question: 'What was the most important lesson you learned from your work life?',
    order: 7,
  },
];

// Life Lessons & Wisdom
export const WISDOM_QUESTIONS: CategoryQuestion[] = [
  {
    id: 'wisdom-1',
    categoryId: 'wisdom',
    question: 'What is the most important lesson life has taught you?',
    order: 1,
  },
  {
    id: 'wisdom-2',
    categoryId: 'wisdom',
    question: 'If you could give your 20-year-old self one piece of advice, what would it be?',
    order: 2,
  },
  {
    id: 'wisdom-3',
    categoryId: 'wisdom',
    question: 'What does happiness mean to you?',
    order: 3,
  },
  {
    id: 'wisdom-4',
    categoryId: 'wisdom',
    question: 'Describe a time you faced a great fear.',
    order: 4,
  },
  {
    id: 'wisdom-5',
    categoryId: 'wisdom',
    question: 'What are you most grateful for?',
    order: 5,
  },
  {
    id: 'wisdom-6',
    categoryId: 'wisdom',
    question: 'How do you want to be remembered?',
    order: 6,
  },
  {
    id: 'wisdom-7',
    categoryId: 'wisdom',
    question: 'What do you believe is the key to a good life?',
    order: 7,
  },
];

// Combined map for easy access
export const CATEGORY_QUESTIONS_MAP: { [categoryId: string]: CategoryQuestion[] } = {
  'getting-started': GETTING_STARTED_QUESTIONS,
  'early-life': EARLY_LIFE_QUESTIONS,
  'family': FAMILY_QUESTIONS,
  'career': CAREER_QUESTIONS,
  'wisdom': WISDOM_QUESTIONS,
};

// Helper function to get questions by category ID
export function getQuestionsByCategory(categoryId: string): CategoryQuestion[] {
  return CATEGORY_QUESTIONS_MAP[categoryId] || [];
}

// Helper function to get a specific question
export function getQuestionById(questionId: string): CategoryQuestion | undefined {
  for (const questions of Object.values(CATEGORY_QUESTIONS_MAP)) {
    const question = questions.find(q => q.id === questionId);
    if (question) return question;
  }
  return undefined;
}
