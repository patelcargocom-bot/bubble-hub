import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS, DAILY_REWARDS } from '@/constants/theme';
import { Gift, Coins, Flame, Check } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DailyRewardsScreen() {
  const router = useRouter();
  const { lastClaimDate, streakCount, claimDailyReward, totalCoins } = useGame();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const canClaim = lastClaimDate !== today;
  const currentDay = canClaim ? (streakCount % 7) + 1 : (streakCount % 7);
  if (currentDay === 0 && streakCount > 0) currentDay = 7;

  const handleClaim = async () => {
    if (canClaim) {
      const reward = await claimDailyReward();
      if (reward > 0) {
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.2,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <Text style={styles.title}>Daily Rewards</Text>
        <View style={styles.coinsContainer}>
          <Coins color={COLORS.gold} size={20} />
          <Text style={styles.coinsText}>{totalCoins.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.streakContainer}>
        <Flame color={COLORS.warning} size={24} />
        <Text style={styles.streakText}>
          {streakCount > 0 ? `${streakCount} Day Streak!` : 'Start your streak!'}
        </Text>
      </View>

      <View style={styles.rewardsGrid}>
        {DAILY_REWARDS.map((reward, index) => {
          const day = index + 1;
          const isCompleted = day <= (streakCount % 7 || 0);
          const isCurrent = day === (currentDay === 7 ? 7 : (streakCount % 7) + 1);
          const isSeventh = day === 7;

          return (
            <View
              key={day}
              style={[
                styles.rewardCard,
                isCurrent && styles.currentReward,
                isCompleted && styles.completedReward,
                isSeventh && styles.seventhReward,
              ]}
            >
              <Text style={[
                styles.dayText,
                (isCurrent || isCompleted) && styles.activeDayText
              ]}>
                Day {day}
              </Text>

              <View style={styles.rewardAmount}>
                <Coins
                  color={isSeventh ? COLORS.gold : COLORS.textSecondary}
                  size={20}
                />
                <Text style={[
                  styles.rewardCoins,
                  (isCurrent || isCompleted) && styles.activeRewardCoins
                ]}>
                  {reward.coins}
                </Text>
              </View>

              {(isCompleted || (!canClaim && day === (streakCount % 7))) && (
                <View style={styles.checkContainer}>
                  <Check color={COLORS.success} size={20} />
                </View>
              )}
            </View>
          );
        })}
      </View>

      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={styles.claimButton}
          onPress={handleClaim}
          activeOpacity={0.8}
          disabled={!canClaim}
        >
          <LinearGradient
            colors={canClaim ? COLORS.gradients.primary : ['#333', '#222']}
            style={styles.claimGradient}
          >
            <Gift color="white" size={28} />
            <Text style={styles.claimText}>
              {canClaim
                ? `Claim ${DAILY_REWARDS[currentDay - 1]?.coins || 200} Coins!`
                : 'Already Claimed Today'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>How it works:</Text>
        <Text style={styles.infoText}>
          Log in daily to claim your reward. Consecutive days increase your streak bonus!
        </Text>
        <Text style={styles.infoText}>
          7-day streak = Bonus 200 coins!
        </Text>
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  coinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  coinsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 8,
  },
  streakText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.warning,
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 10,
  },
  rewardCard: {
    width: (SCREEN_WIDTH - 50) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currentReward: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
  },
  completedReward: {
    backgroundColor: 'rgba(72, 187, 120, 0.15)',
    borderColor: COLORS.success,
  },
  seventhReward: {
    width: SCREEN_WIDTH - 40,
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
  },
  dayText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  activeDayText: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  rewardAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rewardCoins: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
  },
  activeRewardCoins: {
    color: COLORS.text,
  },
  checkContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.success,
    borderRadius: 12,
    padding: 4,
  },
  claimButton: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  claimGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 30,
    gap: 12,
  },
  claimText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  infoContainer: {
    paddingHorizontal: 20,
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginHorizontal: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 6,
    lineHeight: 20,
  },
});
