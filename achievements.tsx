import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS, ACHIEVEMENTS } from '@/constants/theme';
import { Trophy, Check, Lock, ArrowLeft } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AchievementsScreen() {
  const router = useRouter();
  const { achievements, totalCoins } = useGame();

  const unlockedCount = achievements.length;
  const totalAchievements = ACHIEVEMENTS.length;

  const getProgressPercentage = (achievementId: string): number => {
    if (achievements.includes(achievementId)) return 100;
    return Math.random() * 80;
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Achievements</Text>
          <Text style={styles.headerProgress}>
            {unlockedCount} / {totalAchievements} Unlocked
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>Overall Progress</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(unlockedCount / totalAchievements) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round((unlockedCount / totalAchievements) * 100)}%
          </Text>
        </View>

        <View style={styles.achievementsGrid}>
          {ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = achievements.includes(achievement.id);
            const progress = getProgressPercentage(achievement.id);

            return (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  isUnlocked && styles.achievementUnlocked,
                ]}
              >
                <View style={styles.achievementHeader}>
                  <View
                    style={[
                      styles.iconContainer,
                      isUnlocked && styles.iconUnlocked,
                    ]}
                  >
                    {isUnlocked ? (
                      <Trophy color={COLORS.gold} size={24} />
                    ) : (
                      <Lock color={COLORS.textSecondary} size={20} />
                    )}
                  </View>
                  <View style={styles.achievementInfo}>
                    <Text
                      style={[
                        styles.achievementName,
                        isUnlocked && styles.achievementNameUnlocked,
                      ]}
                    >
                      {achievement.name}
                    </Text>
                    <Text style={styles.achievementDescription}>
                      {isUnlocked ? 'Completed!' : achievement.description}
                    </Text>
                  </View>
                </View>

                {!isUnlocked && (
                  <View style={styles.achievementProgress}>
                    <View style={styles.miniProgressBar}>
                      <View
                        style={[
                          styles.miniProgressFill,
                          { width: `${progress}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressPercentage}>
                      {Math.round(progress)}%
                    </Text>
                  </View>
                )}

                <View style={styles.rewardContainer}>
                  <Text style={styles.rewardLabel}>Reward:</Text>
                  <Text
                    style={[
                      styles.rewardValue,
                      isUnlocked && styles.rewardClaimed,
                    ]}
                  >
                    {isUnlocked ? 'Claimed' : `+${achievement.coins}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1419',
    paddingTop: 60,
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
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerProgress: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  progressLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  achievementsGrid: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  achievementUnlocked: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.gold + '40',
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconUnlocked: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  achievementNameUnlocked: {
    color: COLORS.text,
  },
  achievementDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  achievementProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  miniProgressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  progressPercentage: {
    fontSize: 12,
    color: COLORS.textSecondary,
    width: 40,
    textAlign: 'right',
  },
  rewardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  rewardLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  rewardValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  rewardClaimed: {
    color: COLORS.success,
  },
});
