import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

export interface LevelData {
  stars: number;
  score: number;
  completed: boolean;
}

export interface GameState {
  session: Session | null;
  currentLevel: number;
  totalCoins: number;
  totalScore: number;
  levelsCompleted: Record<number, LevelData>;
  bombBubbles: number;
  rainbowBubbles: number;
  fireBubbles: number;
  lineClears: number;
  lastClaimDate: string | null;
  streakCount: number;
  achievements: string[];
  isLoading: boolean;
}

interface GameContextType extends GameState {
  updateProgress: (level: number, stars: number, score: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  spendCoins: (amount: number) => Promise<boolean>;
  usePowerUp: (type: 'bomb' | 'rainbow' | 'fire' | 'lineClear') => Promise<boolean>;
  addPowerUps: (type: 'bomb' | 'rainbow' | 'fire' | 'lineClear', amount: number) => Promise<void>;
  claimDailyReward: () => Promise<number>;
  unlockAchievement: (achievementId: string) => Promise<void>;
  setCurrentLevel: (level: number) => void;
  signInAnonymously: () => Promise<void>;
}

const defaultGameState: GameState = {
  session: null,
  currentLevel: 1,
  totalCoins: 500,
  totalScore: 0,
  levelsCompleted: {},
  bombBubbles: 1,
  rainbowBubbles: 1,
  fireBubbles: 1,
  lineClears: 1,
  lastClaimDate: null,
  streakCount: 0,
  achievements: [],
  isLoading: true,
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(defaultGameState);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadGameData(session);
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadGameData(session);
      } else {
        setState(defaultGameState);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadGameData = async (session: Session) => {
    try {
      const [progressResult, powerUpsResult, dailyRewardsResult, achievementsResult] = await Promise.all([
        supabase.from('game_progress').select('*').eq('player_id', session.user.id).maybeSingle(),
        supabase.from('power_ups').select('*').eq('player_id', session.user.id).maybeSingle(),
        supabase.from('daily_rewards').select('*').eq('player_id', session.user.id).maybeSingle(),
        supabase.from('achievements').select('achievement_id').eq('player_id', session.user.id),
      ]);

      const progress = progressResult.data;
      const powerUps = powerUpsResult.data;
      const dailyRewards = dailyRewardsResult.data;
      const achievements = achievementsResult.data?.map(a => a.achievement_id) || [];

      setState(prev => ({
        ...prev,
        session,
        currentLevel: progress?.current_level || 1,
        totalCoins: progress?.total_coins || 500,
        totalScore: progress?.total_score || 0,
        levelsCompleted: progress?.levels_completed || {},
        bombBubbles: powerUps?.bomb_bubble || 0,
        rainbowBubbles: powerUps?.rainbow_bubble || 0,
        fireBubbles: powerUps?.fire_bubble || 0,
        lineClears: powerUps?.line_clear || 0,
        lastClaimDate: dailyRewards?.last_claim_date || null,
        streakCount: dailyRewards?.streak_count || 0,
        achievements,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Error loading game data:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const updateProgress = async (level: number, stars: number, score: number) => {
    if (!state.session) return;

    const newLevelsCompleted = { ...state.levelsCompleted };
    const existingData = newLevelsCompleted[level] || { stars: 0, score: 0, completed: false };

    newLevelsCompleted[level] = {
      stars: Math.max(existingData.stars, stars),
      score: Math.max(existingData.score, score),
      completed: true,
    };

    const newTotalScore = state.totalScore + (score - (existingData.score || 0));
    const newCurrentLevel = Math.max(state.currentLevel, level + 1);

    await supabase.from('game_progress').update({
      current_level: newCurrentLevel,
      total_score: newTotalScore,
      levels_completed: newLevelsCompleted,
      updated_at: new Date().toISOString(),
    }).eq('player_id', state.session.user.id);

    setState(prev => ({
      ...prev,
      currentLevel: newCurrentLevel,
      totalScore: newTotalScore,
      levelsCompleted: newLevelsCompleted,
    }));
  };

  const addCoins = async (amount: number) => {
    if (!state.session) return;

    const newTotalCoins = state.totalCoins + amount;
    await supabase.from('game_progress').update({
      total_coins: newTotalCoins,
    }).eq('player_id', state.session.user.id);

    setState(prev => ({ ...prev, totalCoins: newTotalCoins }));
  };

  const spendCoins = async (amount: number): Promise<boolean> => {
    if (!state.session || state.totalCoins < amount) return false;

    const newTotalCoins = state.totalCoins - amount;
    await supabase.from('game_progress').update({
      total_coins: newTotalCoins,
    }).eq('player_id', state.session.user.id);

    setState(prev => ({ ...prev, totalCoins: newTotalCoins }));
    return true;
  };

  const usePowerUp = async (type: 'bomb' | 'rainbow' | 'fire' | 'lineClear'): Promise<boolean> => {
    if (!state.session) return false;

    const powerUpKey = type === 'bomb' ? 'bomb_bubble' :
                       type === 'rainbow' ? 'rainbow_bubble' :
                       type === 'fire' ? 'fire_bubble' : 'line_clear';
    const stateKey = type === 'bomb' ? 'bombBubbles' :
                      type === 'rainbow' ? 'rainbowBubbles' :
                      type === 'fire' ? 'fireBubbles' : 'lineClears';

    const currentAmount = state[stateKey as keyof GameState] as number;
    if (currentAmount <= 0) return false;

    await supabase.from('power_ups').update({
      [powerUpKey]: currentAmount - 1,
    }).eq('player_id', state.session.user.id);

    setState(prev => ({ ...prev, [stateKey]: currentAmount - 1 }));
    return true;
  };

  const addPowerUps = async (type: 'bomb' | 'rainbow' | 'fire' | 'lineClear', amount: number) => {
    if (!state.session) return;

    const powerUpKey = type === 'bomb' ? 'bomb_bubble' :
                       type === 'rainbow' ? 'rainbow_bubble' :
                       type === 'fire' ? 'fire_bubble' : 'line_clear';
    const stateKey = type === 'bomb' ? 'bombBubbles' :
                      type === 'rainbow' ? 'rainbowBubbles' :
                      type === 'fire' ? 'fireBubbles' : 'lineClears';

    const currentAmount = state[stateKey as keyof GameState] as number;
    const newAmount = currentAmount + amount;

    await supabase.from('power_ups').update({
      [powerUpKey]: newAmount,
    }).eq('player_id', state.session.user.id);

    setState(prev => ({ ...prev, [stateKey]: newAmount }));
  };

  const claimDailyReward = async (): Promise<number> => {
    if (!state.session) return 0;

    const today = new Date().toISOString().split('T')[0];
    if (state.lastClaimDate === today) return 0;

    const lastDate = state.lastClaimDate ? new Date(state.lastClaimDate) : null;
    const todayDate = new Date(today);
    const isConsecutive = lastDate &&
      (todayDate.getTime() - lastDate.getTime()) === 86400000;

    const newStreak = isConsecutive ? state.streakCount + 1 : 1;
    const rewardAmount = Math.min(50 + (newStreak * 10), 200);

    await Promise.all([
      supabase.from('daily_rewards').update({
        last_claim_date: today,
        streak_count: newStreak,
        total_claimed: rewardAmount,
      }).eq('player_id', state.session.user.id),
      addCoins(rewardAmount),
    ]);

    setState(prev => ({
      ...prev,
      lastClaimDate: today,
      streakCount: newStreak,
    }));

    return rewardAmount;
  };

  const unlockAchievement = async (achievementId: string) => {
    if (!state.session || state.achievements.includes(achievementId)) return;

    await supabase.from('achievements').insert({
      player_id: state.session.user.id,
      achievement_id: achievementId,
      completed: true,
      completed_at: new Date().toISOString(),
    });

    setState(prev => ({
      ...prev,
      achievements: [...prev.achievements, achievementId],
    }));
  };

  const setCurrentLevel = (level: number) => {
    setState(prev => ({ ...prev, currentLevel: level }));
  };

  const signInAnonymously = async () => {
    try {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  const value: GameContextType = {
    ...state,
    updateProgress,
    addCoins,
    spendCoins,
    usePowerUp,
    addPowerUps,
    claimDailyReward,
    unlockAchievement,
    setCurrentLevel,
    signInAnonymously,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
