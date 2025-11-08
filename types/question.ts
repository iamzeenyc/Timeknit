/**
 * Question types for Heritagelink app
 */

export interface StarterQuestion {
  id: string;
  question: string;
  order: number;
}

export interface QuestionAnswer {
  questionId: string;
  answer: string;
  photoUri?: string;
}

export const STARTER_QUESTIONS: StarterQuestion[] = [
  {
    id: 'q1',
    question: 'What is your earliest childhood memory?',
    order: 1,
  },
  {
    id: 'q2',
    question: 'Describe the house you grew up in.',
    order: 2,
  },
  {
    id: 'q3',
    question: 'Who were your best friends as a child?',
    order: 3,
  },
  {
    id: 'q4',
    question: 'What was school like for you?',
    order: 4,
  },
  {
    id: 'q5',
    question: 'Tell me about your parents.',
    order: 5,
  },
  {
    id: 'q6',
    question: 'What was a favorite family tradition when you were young?',
    order: 6,
  },
  {
    id: 'q7',
    question: 'What did you want to be when you grew up?',
    order: 7,
  },
  {
    id: 'q8',
    question: 'How did you meet your spouse/partner?',
    order: 8,
  },
  {
    id: 'q9',
    question: 'Tell me about your wedding day.',
    order: 9,
  },
  {
    id: 'q10',
    question: 'What was it like becoming a parent for the first time?',
    order: 10,
  },
];
