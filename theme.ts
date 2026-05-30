export const COLORS = {
  primary: '#FF6B35',
  secondary: '#F7C59F',
  accent: '#2EC4B6',
  success: '#48BB78',
  warning: '#FFA500',
  error: '#E53E3E',
  background: '#0F1419',
  surface: '#1A1F25',
  surfaceLight: '#2A3038',
  text: '#FFFFFF',
  textSecondary: '#8899A6',
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',

  bubbles: {
    red: '#E53E3E',
    orange: '#FF8C00',
    yellow: '#FFD700',
    green: '#48BB78',
    blue: '#4299E1',
    purple: '#9F7AEA',
    pink: '#ED64A6',
    cyan: '#00D9FF',
    white: '#FFFFFF',
    black: '#2D3748',
  },

  gradients: {
    primary: ['#FF6B35', '#FF8C42'],
    secondary: ['#F7C59F', '#FDE68A'],
    accent: ['#2EC4B6', '#38B2AC'],
    background: ['#0F1419', '#1A1F25'],
    success: ['#48BB78', '#38A169'],
  },
};

export const SIZES = {
  base: 8,
  font: 14,
  radius: 12,
  space: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  bubble: {
    radius: 18,
    spacing: 2,
  },
};

export const FONTS = {
  regular: 'System',
  bold: 'System',
  light: 'System',
};

export const BUBBLE_COLORS = [
  '#E53E3E', // red
  '#FF8C00', // orange
  '#FFD700', // yellow
  '#48BB78', // green
  '#4299E1', // blue
  '#9F7AEA', // purple
  '#ED64A6', // pink
];

export const POWER_UP_TYPES = {
  BOMB: 'bomb',
  RAINBOW: 'rainbow',
  FIRE: 'fire',
  LINE_CLEAR: 'lineClear',
} as const;

export const ACHIEVEMENTS = [
  { id: 'first_win', name: 'First Victory', description: 'Complete your first level', coins: 50 },
  { id: 'level_10', name: 'Rising Star', description: 'Reach level 10', coins: 100 },
  { id: 'level_50', name: 'Bubble Master', description: 'Reach level 50', coins: 250 },
  { id: 'level_100', name: 'Century Club', description: 'Reach level 100', coins: 500 },
  { id: 'level_250', name: 'Halfway Hero', description: 'Reach level 250', coins: 1000 },
  { id: 'level_500', name: 'Legendary', description: 'Complete all 500 levels', coins: 5000 },
  { id: 'combo_3', name: 'Combo Starter', description: 'Get a 3x combo', coins: 75 },
  { id: 'combo_5', name: 'Combo Master', description: 'Get a 5x combo', coins: 150 },
  { id: 'combo_10', name: 'Combo King', description: 'Get a 10x combo', coins: 300 },
  { id: 'stars_100', name: 'Star Collector', description: 'Earn 100 stars', coins: 200 },
  { id: 'stars_500', name: 'Star Hunter', description: 'Earn 500 stars', coins: 500 },
  { id: 'stars_1000', name: 'Star Lord', description: 'Earn 1000 stars', coins: 1500 },
  { id: 'coins_1000', name: 'Rich Player', description: 'Collect 1000 coins', coins: 100 },
  { id: 'coins_5000', name: 'Wealthy Player', description: 'Collect 5000 coins', coins: 250 },
  { id: 'coins_10000', name: 'Millionaire', description: 'Collect 10000 coins', coins: 500 },
  { id: 'streak_7', name: 'Week Warrior', description: '7 day login streak', coins: 200 },
  { id: 'streak_30', name: 'Month Master', description: '30 day login streak', coins: 1000 },
];

export const DAILY_REWARDS = [
  { day: 1, coins: 50 },
  { day: 2, coins: 60 },
  { day: 3, coins: 70 },
  { day: 4, coins: 80 },
  { day: 5, coins: 90 },
  { day: 6, coins: 100 },
  { day: 7, coins: 300 },
];
