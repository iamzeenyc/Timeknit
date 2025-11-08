/**
 * Mock data for story projects
 * In production, this will be replaced with AsyncStorage data
 */

import { StoryProject } from '@/types/story';

export const mockStoryProjects: StoryProject[] = [
  {
    id: '1',
    title: "Grandma Jean's Story",
    subject: 'Grandma Jean',
    description: 'Stories from her childhood in the countryside',
    createdAt: new Date('2024-01-15'),
    lastModified: new Date('2024-02-10'),
    progress: 65,
  },
  {
    id: '2',
    title: "Uncle Robert's Memories",
    subject: 'Uncle Robert',
    description: 'His adventures in the Navy and beyond',
    createdAt: new Date('2024-02-01'),
    lastModified: new Date('2024-02-08'),
    progress: 40,
  },
  {
    id: '3',
    title: "Dad's Early Years",
    subject: 'Dad',
    description: 'Growing up in the 1960s',
    createdAt: new Date('2024-01-20'),
    lastModified: new Date('2024-01-25'),
    progress: 25,
  },
  {
    id: '4',
    title: "Mom's Family Recipes",
    subject: 'Mom',
    description: 'Traditional recipes passed down through generations',
    createdAt: new Date('2024-02-05'),
    lastModified: new Date('2024-02-09'),
    progress: 80,
  },
];
