import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS } from '@/constants/theme';
import { Play, Gamepad2, Gift, ShoppingBag, Trophy, Coins, Star, ChevronRight } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { currentLevel, totalCoins, totalScore, levelsCompleted } = useGame();

  const completedLevels = Object.keys(levelsCompleted).length;
  const totalStars = Object.values(levelsCompleted).reduce((sum: number, level) => sum + (level as any).stars, 0);
  const maxLevel = Math.max(parseInt(Object.keys(levelsCompleted).pop() || '1'), currentLevel);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Coins color={COLORS.gold} size={20} />
            <Text style={styles.statText}>{totalCoins.toLocaleString()}</Text>
          </View>
          <View style={styles.statItem}>
            <Trophy color={COLORS.accent} size={20} />
            <Text style={styles.statText}>{totalScore.toLocaleString()}</Text>
          </View>
          <View style={styles.statItem}>
            <Star color={COLORS.gold} size={20} />
            <Text style={styles.statText}>{totalStars}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>B</Text>
          </View>
          <Text style={styles.title}>Bubble Hub</Text>
          <Text style={styles.tagline}>Pop, Blast and Conquer 500 Levels!</Text>
        </View>

        <TouchableOpacity
          style={styles.playButton}
          onPress={() => router.push(`/game/${currentLevel}`)}
          activeOpacity={0.8}
        >
          <LinearGradient colors={COLORS.gradients.primary} style={styles.playGradient}>
            <Play color="white" size={30} fill="white" />
            <Text style={styles.playText}>Play Now</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.levelInfo}>
          <Text style={styles.levelLabel}>Current Level</Text>
          <Text style={styles.levelNumber}>{currentLevel}</Text>
        </View>

        <View style={styles.menuGrid}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/(tabs)/levels')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconBg}>
              <Gamepad2 color={COLORS.accent} size={28} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Level Selection</Text>
              <Text style={styles.menuSubtitle}>{completedLevels}/500 Levels</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/daily-reward')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconBg}>
              <Gift color={COLORS.warning} size={28} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Daily Rewards</Text>
              <Text style={styles.menuSubtitle}>Claim your daily bonus!</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/shop')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconBg}>
              <ShoppingBag color={COLORS.bubbles.pink} size={28} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Shop</Text>
              <Text style={styles.menuSubtitle}>Buy Power-ups & Boosters</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/achievements')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconBg}>
              <Trophy color={COLORS.gold} size={28} />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Achievements</Text>
              <Text style={styles.menuSubtitle}>Track your progress</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>
        </View>

        <View style={styles.progressSection}>
          <Text style={styles.progressTitle}>Progress</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${(completedLevels / 500) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{completedLevels} of 500 levels completed</Text>
        </View>
      </ScrollView>
    </View>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingVertical: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  logoSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: 44,
    fontWeight: 'bold',
    color: 'white',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  playButton: {
    marginBottom: 20,
  },
  playGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 30,
    gap: 12,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  playText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  levelInfo: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 15,
    borderRadius: 16,
  },
  levelLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  levelNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  menuGrid: {
    gap: 12,
    marginBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  menuIconBg: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  progressSection: {
    marginTop: 10,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});
