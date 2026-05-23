import type { ArenaTemplate } from '@/types/level';

export const ARENA_TEMPLATES: ArenaTemplate[] = [
  { id: 'single_lane', name: 'Single Lane', lanes: 1, complexity: 1, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'double_lane', name: 'Double Lane', lanes: 2, complexity: 2, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'triple_lane', name: 'Triple Lane', lanes: 3, complexity: 3, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'split_bridge', name: 'Split Bridge', lanes: 2, complexity: 3, supportsHazards: true, pathingStyle: 'branching' },
  { id: 'maze_paths', name: 'Maze Paths', lanes: 2, complexity: 4, supportsHazards: true, pathingStyle: 'branching' },
  { id: 'moving_platforms', name: 'Moving Platforms', lanes: 2, complexity: 4, supportsHazards: false, pathingStyle: 'linear' },
  { id: 'floating_islands', name: 'Floating Islands', lanes: 2, complexity: 4, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'collapsing_paths', name: 'Collapsing Paths', lanes: 2, complexity: 4, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'fortress_layout', name: 'Fortress Layout', lanes: 3, complexity: 5, supportsHazards: true, pathingStyle: 'branching' },
  { id: 'boss_arena', name: 'Boss Arena', lanes: 1, complexity: 5, supportsHazards: true, pathingStyle: 'circular' },
  { id: 'escort_path', name: 'Escort Path', lanes: 2, complexity: 3, supportsHazards: true, pathingStyle: 'linear' },
  { id: 'survival_circle', name: 'Survival Circle', lanes: 1, complexity: 4, supportsHazards: true, pathingStyle: 'circular' },
];
