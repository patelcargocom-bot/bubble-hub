export type BubbleColor = string;

export interface Bubble {
  id: string;
  row: number;
  col: number;
  color: BubbleColor;
  x: number;
  y: number;
  isPopped?: boolean;
  isFalling?: boolean;
  powerUp?: 'bomb' | 'rainbow' | 'fire' | 'lineClear';
}

export interface GridPosition {
  row: number;
  col: number;
}

export interface ShootingBubble {
  x: number;
  y: number;
  color: BubbleColor;
  powerUp?: 'bomb' | 'rainbow' | 'fire' | 'lineClear';
  vx: number;
  vy: number;
  isMoving: boolean;
}

export interface GameState {
  bubbles: Bubble[];
  currentBubble: ShootingBubble | null;
  nextBubbleColor: BubbleColor;
  score: number;
  combo: number;
  bubblesInFlight: Bubble[];
  gameOver: boolean;
  levelComplete: boolean;
}

export interface LevelConfig {
  level: number;
  rows: number;
  colors: string[];
  targetScore: number;
  movesRequired: number;
  pattern?: 'random' | 'checker' | 'stripes' | 'gradient' | 'special';
  obstacles?: GridPosition[];
}

export interface PowerUpEffect {
  type: 'bomb' | 'rainbow' | 'fire' | 'lineClear';
  x: number;
  y: number;
  affectedBubbles: Bubble[];
}
