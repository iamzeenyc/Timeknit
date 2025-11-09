/**
 * Tree Layout Algorithm
 * Calculates positions for family members in a hierarchical tree
 */

import { FamilyMember, Relationship, TreeNode } from '@/types/familyMember';

const CARD_WIDTH = 140;
const CARD_HEIGHT = 160;
const HORIZONTAL_SPACING = 40;
const VERTICAL_SPACING = 100;

interface FamilyGraph {
  [memberId: string]: {
    member: FamilyMember;
    parents: string[];
    spouse?: string;
    children: string[];
    siblings: string[];
  };
}

export function calculateTreeLayout(
  members: FamilyMember[],
  relationships: Relationship[]
): TreeNode[] {
  if (members.length === 0) return [];

  // If no relationships, return grid layout
  if (relationships.length === 0) {
    return members.map((member, index) => ({
      member,
      x: (index % 2) * (CARD_WIDTH + HORIZONTAL_SPACING) + HORIZONTAL_SPACING,
      y: Math.floor(index / 2) * (CARD_HEIGHT + VERTICAL_SPACING) + VERTICAL_SPACING,
      level: 0,
    }));
  }

  // Build family graph
  const graph: FamilyGraph = {};
  members.forEach((member) => {
    graph[member.id] = {
      member,
      parents: [],
      children: [],
      siblings: [],
    };
  });

  // Process relationships
  relationships.forEach((rel) => {
    if (!graph[rel.fromMemberId] || !graph[rel.toMemberId]) return;

    switch (rel.type) {
      case 'parent':
        graph[rel.fromMemberId].parents.push(rel.toMemberId);
        graph[rel.toMemberId].children.push(rel.fromMemberId);
        break;
      case 'child':
        graph[rel.fromMemberId].children.push(rel.toMemberId);
        graph[rel.toMemberId].parents.push(rel.fromMemberId);
        break;
      case 'spouse':
        graph[rel.fromMemberId].spouse = rel.toMemberId;
        graph[rel.toMemberId].spouse = rel.fromMemberId;
        break;
      case 'sibling':
        graph[rel.fromMemberId].siblings.push(rel.toMemberId);
        graph[rel.toMemberId].siblings.push(rel.fromMemberId);
        break;
    }
  });

  // Find root members (those without parents)
  const roots = members.filter(
    (m) => graph[m.id].parents.length === 0
  );

  if (roots.length === 0) {
    // Fallback to first member if no clear root
    return layoutFromRoot(members[0], graph, new Set());
  }

  // Layout from each root and combine
  const allNodes: TreeNode[] = [];
  const processedGlobal = new Set<string>();
  let currentX = HORIZONTAL_SPACING;

  roots.forEach((root) => {
    // Skip if this root was already processed as part of another subtree
    if (processedGlobal.has(root.id)) {
      return;
    }

    const processed = new Set<string>();
    const rootNodes = layoutFromRoot(root, graph, processed);

    // Offset nodes by currentX and track globally processed nodes
    rootNodes.forEach((node) => {
      if (!processedGlobal.has(node.member.id)) {
        allNodes.push({
          ...node,
          x: node.x + currentX,
        });
        processedGlobal.add(node.member.id);
      }
    });

    // Calculate the width of this subtree
    const maxX = Math.max(...rootNodes.map((n) => n.x));
    currentX = maxX + CARD_WIDTH + HORIZONTAL_SPACING * 2;
  });

  // Final deduplication pass - ensure each member appears only once
  // This is the ultimate safeguard against any duplication bugs
  const uniqueNodes = new Map<string, TreeNode>();
  allNodes.forEach((node) => {
    if (!uniqueNodes.has(node.member.id)) {
      uniqueNodes.set(node.member.id, node);
    }
  });

  return Array.from(uniqueNodes.values());
}

function layoutFromRoot(
  root: FamilyMember,
  graph: FamilyGraph,
  processed: Set<string>
): TreeNode[] {
  const nodes: TreeNode[] = [];
  const levels: Map<number, string[]> = new Map();

  // Build level map using BFS
  const queue: Array<{ id: string; level: number }> = [{ id: root.id, level: 0 }];
  processed.add(root.id);

  while (queue.length > 0) {
    const { id, level } = queue.shift()!;

    // Only add to level if not already in this level
    if (!levels.has(level)) {
      levels.set(level, []);
    }

    // Check if this member is already in this level to prevent duplicates
    const currentLevel = levels.get(level)!;
    if (!currentLevel.includes(id)) {
      currentLevel.push(id);
    }

    const node = graph[id];

    // Add spouse at same level
    if (node.spouse && !processed.has(node.spouse)) {
      processed.add(node.spouse);
      if (!currentLevel.includes(node.spouse)) {
        currentLevel.push(node.spouse);
      }
    }

    // Add siblings at same level
    node.siblings.forEach((siblingId) => {
      if (!processed.has(siblingId)) {
        processed.add(siblingId);
        if (!currentLevel.includes(siblingId)) {
          currentLevel.push(siblingId);
        }

        // Also add the sibling's spouse if they have one
        const siblingNode = graph[siblingId];
        if (siblingNode && siblingNode.spouse && !processed.has(siblingNode.spouse)) {
          processed.add(siblingNode.spouse);
          if (!currentLevel.includes(siblingNode.spouse)) {
            currentLevel.push(siblingNode.spouse);
          }
        }
      }
    });

    // Add children at next level
    node.children.forEach((childId) => {
      if (!processed.has(childId)) {
        processed.add(childId);
        queue.push({ id: childId, level: level + 1 });
      }
    });
  }

  // Calculate positions
  Array.from(levels.entries()).forEach(([level, memberIds]) => {
    const totalWidth = memberIds.length * CARD_WIDTH + (memberIds.length - 1) * HORIZONTAL_SPACING;
    let startX = -totalWidth / 2;

    memberIds.forEach((memberId, index) => {
      const member = graph[memberId].member;
      const x = startX + index * (CARD_WIDTH + HORIZONTAL_SPACING) + CARD_WIDTH / 2;
      const y = level * (CARD_HEIGHT + VERTICAL_SPACING) + VERTICAL_SPACING;

      nodes.push({
        member,
        x,
        y,
        level,
      });
    });
  });

  return nodes;
}

export function calculateConnectingLines(
  nodes: TreeNode[],
  relationships: Relationship[]
): { x1: number; y1: number; x2: number; y2: number; type: string }[] {
  const lines: { x1: number; y1: number; x2: number; y2: number; type: string }[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.member.id, n]));

  relationships.forEach((rel) => {
    const from = nodeMap.get(rel.fromMemberId);
    const to = nodeMap.get(rel.toMemberId);

    if (!from || !to) return;

    const fromCenterX = from.x + CARD_WIDTH / 2;
    const fromCenterY = from.y + CARD_HEIGHT / 2;
    const toCenterX = to.x + CARD_WIDTH / 2;
    const toCenterY = to.y + CARD_HEIGHT / 2;

    switch (rel.type) {
      case 'parent':
      case 'child':
        // Vertical line from parent to child
        lines.push({
          x1: toCenterX,
          y1: toCenterY + CARD_HEIGHT / 2,
          x2: fromCenterX,
          y2: fromCenterY - CARD_HEIGHT / 2,
          type: 'parent-child',
        });
        break;
      case 'spouse':
        // Horizontal line between spouses
        lines.push({
          x1: fromCenterX + CARD_WIDTH / 2,
          y1: fromCenterY,
          x2: toCenterX - CARD_WIDTH / 2,
          y2: toCenterY,
          type: 'spouse',
        });
        break;
      case 'sibling':
        // Only draw sibling connection if they're on the same level
        if (from.level === to.level) {
          // Horizontal line between siblings (above their cards)
          const minX = Math.min(fromCenterX, toCenterX);
          const maxX = Math.max(fromCenterX, toCenterX);
          const y = fromCenterY - CARD_HEIGHT / 3;
          lines.push({
            x1: minX,
            y1: y,
            x2: maxX,
            y2: y,
            type: 'sibling',
          });
        }
        break;
    }
  });

  return lines;
}
