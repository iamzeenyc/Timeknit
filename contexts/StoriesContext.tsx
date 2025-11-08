/**
 * Stories Context
 * Global state management for story projects
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoryProject } from '@/types/story';
import { mockStoryProjects } from '@/data/mockStories';

const STORAGE_KEY = '@heritagelink_stories';

interface StoriesContextType {
  stories: StoryProject[];
  addStory: (story: Omit<StoryProject, 'id' | 'createdAt' | 'lastModified'>) => Promise<void>;
  updateStory: (id: string, updates: Partial<StoryProject>) => Promise<void>;
  deleteStory: (id: string) => Promise<void>;
  loading: boolean;
}

const StoriesContext = createContext<StoriesContextType | undefined>(undefined);

export function StoriesProvider({ children }: { children: ReactNode }) {
  const [stories, setStories] = useState<StoryProject[]>([]);
  const [loading, setLoading] = useState(true);

  // Load stories from AsyncStorage on mount
  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const storedStories = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedStories) {
        const parsed = JSON.parse(storedStories);
        // Convert date strings back to Date objects
        const storiesWithDates = parsed.map((story: any) => ({
          ...story,
          createdAt: new Date(story.createdAt),
          lastModified: new Date(story.lastModified),
        }));
        setStories(storiesWithDates);
      } else {
        // First time load - use mock data
        setStories(mockStoryProjects);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mockStoryProjects));
      }
    } catch (error) {
      console.error('Error loading stories:', error);
      // Fallback to mock data on error
      setStories(mockStoryProjects);
    } finally {
      setLoading(false);
    }
  };

  const saveStories = async (newStories: StoryProject[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newStories));
    } catch (error) {
      console.error('Error saving stories:', error);
      throw error;
    }
  };

  const addStory = async (storyData: Omit<StoryProject, 'id' | 'createdAt' | 'lastModified'>) => {
    try {
      const now = new Date();
      const newStory: StoryProject = {
        ...storyData,
        id: `story_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: now,
        lastModified: now,
      };

      const updatedStories = [newStory, ...stories];
      setStories(updatedStories);
      await saveStories(updatedStories);
    } catch (error) {
      console.error('Error adding story:', error);
      throw error;
    }
  };

  const updateStory = async (id: string, updates: Partial<StoryProject>) => {
    try {
      const updatedStories = stories.map(story =>
        story.id === id
          ? { ...story, ...updates, lastModified: new Date() }
          : story
      );
      setStories(updatedStories);
      await saveStories(updatedStories);
    } catch (error) {
      console.error('Error updating story:', error);
      throw error;
    }
  };

  const deleteStory = async (id: string) => {
    try {
      const updatedStories = stories.filter(story => story.id !== id);
      setStories(updatedStories);
      await saveStories(updatedStories);
    } catch (error) {
      console.error('Error deleting story:', error);
      throw error;
    }
  };

  return (
    <StoriesContext.Provider
      value={{
        stories,
        addStory,
        updateStory,
        deleteStory,
        loading,
      }}
    >
      {children}
    </StoriesContext.Provider>
  );
}

export function useStories() {
  const context = useContext(StoriesContext);
  if (context === undefined) {
    throw new Error('useStories must be used within a StoriesProvider');
  }
  return context;
}
