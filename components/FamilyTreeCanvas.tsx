/**
 * FamilyTreeCanvas Component
 * Interactive canvas with pan/zoom for displaying family tree
 */

import React from 'react';
import {
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { FamilyMember, TreeNode } from '@/types/familyMember';
import MemberCard from './MemberCard';
import { Colors } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FamilyTreeCanvasProps {
  nodes: TreeNode[];
  lines: { x1: number; y1: number; x2: number; y2: number; type: string }[];
  onMemberPress: (member: FamilyMember) => void;
}

export default function FamilyTreeCanvas({
  nodes,
  lines,
  onMemberPress,
}: FamilyTreeCanvasProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  // Pinch gesture for zooming
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      // Clamp scale between 0.5 and 2
      scale.value = withSpring(Math.min(Math.max(scale.value, 0.5), 2));
      savedScale.value = scale.value;
    });

  // Pan gesture for dragging
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const composed = Gesture.Simultaneous(pinchGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  // Calculate canvas bounds
  const minX = Math.min(...nodes.map((n) => n.x), 0);
  const minY = Math.min(...nodes.map((n) => n.y), 0);
  const maxX = Math.max(...nodes.map((n) => n.x + 140), SCREEN_WIDTH);
  const maxY = Math.max(...nodes.map((n) => n.y + 160), SCREEN_HEIGHT);

  const canvasWidth = maxX - minX + 200;
  const canvasHeight = maxY - minY + 200;

  return (
    <GestureHandlerRootView style={styles.container}>
      <GestureDetector gesture={composed}>
        <Animated.View
          style={[
            styles.canvas,
            animatedStyle,
            {
              width: canvasWidth,
              height: canvasHeight,
            },
          ]}
        >
          {/* Connecting Lines */}
          <Svg
            style={StyleSheet.absoluteFill}
            width={canvasWidth}
            height={canvasHeight}
          >
            {lines.map((line, index) => (
              <Line
                key={`line-${index}`}
                x1={line.x1 - minX + 100}
                y1={line.y1 - minY + 100}
                x2={line.x2 - minX + 100}
                y2={line.y2 - minY + 100}
                stroke={line.type === 'spouse' ? Colors.accentGold : Colors.primaryGreen}
                strokeWidth={line.type === 'spouse' ? 3 : 2}
                strokeDasharray={line.type === 'spouse' ? undefined : undefined}
              />
            ))}
          </Svg>

          {/* Member Cards */}
          {nodes.map((node) => (
            <TouchableOpacity
              key={node.member.id}
              style={[
                styles.cardContainer,
                {
                  left: node.x - minX + 100,
                  top: node.y - minY + 100,
                },
              ]}
              onPress={() => onMemberPress(node.member)}
              activeOpacity={0.9}
            >
              <MemberCard member={node.member} />
            </TouchableOpacity>
          ))}
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  canvas: {
    position: 'relative',
  },
  cardContainer: {
    position: 'absolute',
  },
});
