import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS, ACHIEVEMENTS } from '@/constants/theme';
import { Star, Coins, Trophy, Zap, Target, Award, TrendingUp } from 'lucide-react-native';

export default function ProfileScreen() {
  const {
    currentLevel,
    totalCoins,
    totalScore,
    levelsCompleted,
    achievements,
  } = useGame();

  const completedLevels = Object.keys(levelsCompleted).length;
  const totalStars = Object.values(levelsCompleted).reduce(
    (sum: number, level) => sum + (level as any).stars,
    0
  );
  const unlockedAchievements = achievements.length;

  const highestScore = Math.max(
    ...Object.values(levelsCompleted).map((l: any) => l.score || 0),
    0
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>B</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.username}>Bubble Hunter</Text>
          <Text style={styles.userLevel}>Level {currentLevel}</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Coins color={COLORS.gold} size={24} />
          <Text style={styles.statValue}>{totalCoins.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </View>

        <View style={styles.statCard}>
          <Star color={COLORS.primary} size={24} />
          <Text style={styles.statValue}>{totalStars}</Text>
          <Text style={styles.statLabel}>Stars</Text>
        </View>

        <View style={styles.statCard}>
          <Trophy color={COLORS.accent} size={24} />
          <Text style={styles.statValue}>{totalScore.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>

        <View style={styles.statCard}>
          <Target color={COLORS.warning} size={24} />
          <Text style={styles.statValue}>{completedLevels}/500</Text>
          <Text style={styles.statLabel}>Levels</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistics</Text>

        <View style={styles.statRow}>
          <View style={styles.statRowLeft}>
            <Zap color={COLORS.warning} size={20} />
            <Text style={styles.statRowText}>Highest Score</Text>
          </View>
          <Text style={styles.statRowValue}>{highestScore.toLocaleString()}</Text>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statRowLeft}>
            <Award color={COLORS.bubbles.pink} size={20} />
            <Text style={styles.statRowText}>Achievements</Text>
          </View>
          <Text style={styles.statRowValue}>{unlockedAchievements}/{ACHIEVEMENTS.length}</Text>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statRowLeft}>
            <TrendingUp color={COLORS.success} size={20} />
            <Text style={styles.statRowText}>Completion</Text>
          </View>
          <Text style={styles.statRowValue}>
            {((completedLevels / 500) * 100).toFixed(1)}%
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Player Rank</Text>
        <View style={styles.rankContainer}>
          <LinearGradient
            colors={COLORS.gradients.primary}
            style={styles.rankBadge}
          >
            <Text style={styles.rankText}>
              {currentLevel >= 400 ? 'Legend' :
               currentLevel >= 300 ? 'Master' :
               currentLevel >= 200 ? 'Expert' :
               currentLevel >= 100 ? 'Advanced' :
               currentLevel >= 50 ? 'Intermediate' : 'Beginner'}
            </Text>
          </LinearGradient>
          <View style={styles.rankProgress}>
            <View style={styles.rankProgressBar}>
              <View
                style={[
                  styles.rankProgressFill,
                  { width: `${(completedLevels / 500) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.rankProgressText}>
              {500 - completedLevels} levels to Legend
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1419',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 70,
    marginBottom: 30,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userLevel: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 10,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  statRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statRowText: {
    fontSize: 16,
    color: COLORS.text,
  },
  statRowValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  rankContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
  },
  rankBadge: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 16,
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  rankProgress: {
    alignItems: 'center',
  },
  rankProgressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  rankProgressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  rankProgressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
