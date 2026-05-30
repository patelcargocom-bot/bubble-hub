import { LevelConfig } from '@/types/game';
import { BUBBLE_COLORS } from '@/constants/theme';

export function generateLevel(level: number): LevelConfig {
  // Calculate difficulty progression
  const difficulty = Math.min(Math.floor(level / 50), 9);
  const subLevel = level % 50;

  // Determine number of rows (increases with level)
  const rows = Math.min(5 + Math.floor(level / 40), 11);

  // Determine number of colors (increases difficulty)
  const colorCount = Math.min(3 + Math.floor(level / 80), 7);
  const colors = BUBBLE_COLORS.slice(0, colorCount);

  // Calculate target score
  const baseTargetScore = 800 + level * 100;
  const targetScore = baseTargetScore + Math.floor(subLevel * 30);

  // Calculate moves required (decreases with level for more challenge)
  const movesRequired = Math.max(12, 25 - Math.floor(level / 25));

  // Determine pattern type based on level
  let pattern: LevelConfig['pattern'] = 'random';
  if (level >= 30) {
    const patterns: LevelConfig['pattern'][] = ['random', 'checker', 'stripes', 'gradient'];
    const patternIndex = Math.floor((level - 30) / 25) % patterns.length;
    pattern = patterns[patternIndex];
  }

  return {
    level,
    rows,
    colors,
    targetScore,
    movesRequired,
    pattern,
  };
}

export function generateBubblesForLevel(config: LevelConfig): string[][] {
  const bubbles: string[][] = [];

  for (let row = 0; row < config.rows; row++) {
    const isOffsetRow = row % 2 === 1;
    const cols = isOffsetRow ? 7 : 8;
    const rowData: string[] = [];

    for (let col = 0; col < cols; col++) {
      let color: string;

      switch (config.pattern) {
        case 'checker':
          color = config.colors[(row + col) % config.colors.length];
          break;

        case 'stripes':
          color = config.colors[row % config.colors.length];
          break;

        case 'gradient':
          const colorIndex = Math.floor((row / config.rows) * config.colors.length);
          const variation = Math.random() > 0.7 ? Math.floor(Math.random() * 2) : 0;
          color = config.colors[Math.min(colorIndex + variation, config.colors.length - 1)];
          break;

        default:
          color = config.colors[Math.floor(Math.random() * config.colors.length)];
      }

      rowData.push(color);
    }
    bubbles.push(rowData);
  }

  return bubbles;
}

export { getStarRating } from './gameEngine';
