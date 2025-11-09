/**
 * Home Screen - Heritagelink App
 * Displays list of ongoing story projects and "Start a New Story" button
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import StoryCard from '@/components/StoryCard';
import PrimaryButton from '@/components/PrimaryButton';
import { useStories } from '@/contexts/StoriesContext';
import { StoryProject } from '@/types/story';
import { Colors, Typography, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { stories, loading } = useStories();

  const handleStartNewStory = () => {
    router.push('/new-story');
  };

  const handleProjectPress = (project: StoryProject) => {
    router.push(`/story/${project.id}`);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Heritagelink</Text>
      <Text style={styles.subtitle}>
        Preserve your family&apos;s precious memories
      </Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        No stories yet. Start preserving your family&apos;s legacy today.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primaryGreen} />
            <Text style={styles.loadingText}>Loading stories...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={stories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StoryCard
              project={item}
              onPress={() => handleProjectPress(item)}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.footer}>
          <PrimaryButton
            title="Start a New Story"
            onPress={handleStartNewStory}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.richWalnut,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    marginBottom: 65, // Tab bar height
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.heading1,
    fontWeight: Typography.bold,
    color: Colors.primaryGreen,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  emptyContainer: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textSecondary,
  },
});
