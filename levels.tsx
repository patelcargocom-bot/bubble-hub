import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS } from '@/constants/theme';
import { Star, Lock, Coins, ChevronLeft, ChevronRight } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMNS = 3;
const ITEM_SIZE = (SCREEN_WIDTH - 80) / COLUMNS;
const TOTAL_LEVELS = 500;
const LEVELS_PER_PAGE = 30;

export default function LevelsScreen() {
  const router = useRouter();
  const { currentLevel, levelsCompleted, totalCoins } = useGame();
  const [currentPage, setCurrentPage] = useState(Math.floor((currentLevel - 1) / LEVELS_PER_PAGE));

  const totalPages = Math.ceil(TOTAL_LEVELS / LEVELS_PER_PAGE);
  const startIndex = currentPage * LEVELS_PER_PAGE + 1;
  const endIndex = Math.min(startIndex + LEVELS_PER_PAGE - 1, TOTAL_LEVELS);
  const levels = Array.from({ length: endIndex - startIndex + 1 }, (_, i) => startIndex + i);

  const handleLevelPress = (level: number) => {
    if (level <= currentLevel) {
      router.push(`/game/${level}`);
    }
  };

  const renderLevelItem = useCallback(
    ({ item: level, index }: { item: number; index: number }) => {
      const isUnlocked = level <= currentLevel;
      const levelData = levelsCompleted[level];
      const stars = levelData?.stars || 0;
      const isCompleted = levelData?.completed || false;

      const getBackgroundColor = () => {
        if (!isUnlocked) return 'rgba(255, 255, 255, 0.05)';
        if (level % 50 === 0) return COLORS.gold;
        if (level % 10 === 0) return COLORS.accent;
        return COLORS.primary;
      };

      return (
        <TouchableOpacity
          style={styles.levelItem}
          onPress={() => handleLevelPress(level)}
          activeOpacity={0.7}
          disabled={!isUnlocked}
        >
          <View
            style={[
              styles.levelCircle,
              { backgroundColor: getBackgroundColor() },
              !isUnlocked && styles.lockedLevel,
            ]}
          >
            {isUnlocked ? (
              <Text style={[
                styles.levelNumber,
                (level % 10 === 0) && styles.specialLevelNumber
              ]}>
                {level}
              </Text>
            ) : (
              <Lock color={COLORS.textSecondary} size={20} />
            )}
          </View>

          {isUnlocked && (
            <View style={styles.starsContainer}>
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  color={star <= stars ? COLORS.gold : COLORS.surfaceLight}
                  size={12}
                  fill={star <= stars ? COLORS.gold : 'transparent'}
                />
              ))}
            </View>
          )}
        </TouchableOpacity>
      );
    },
    [currentLevel, levelsCompleted]
  );

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Level Selection</Text>
        <View style={styles.coinsContainer}>
          <Coins color={COLORS.gold} size={20} />
          <Text style={styles.coinsText}>{totalCoins.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.pagination}>
        <TouchableOpacity
          onPress={goToPreviousPage}
          disabled={currentPage === 0}
          style={[styles.paginationButton, currentPage === 0 && styles.paginationButtonDisabled]}
        >
          <ChevronLeft color={currentPage === 0 ? COLORS.textSecondary : COLORS.primary} size={24} />
        </TouchableOpacity>

        <Text style={styles.paginationText}>
          {startIndex} - {endIndex}
        </Text>

        <TouchableOpacity
          onPress={goToNextPage}
          disabled={currentPage >= totalPages - 1}
          style={[styles.paginationButton, currentPage >= totalPages - 1 && styles.paginationButtonDisabled]}
        >
          <ChevronRight color={currentPage >= totalPages - 1 ? COLORS.textSecondary : COLORS.primary} size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.pageIndicator}>
        <Text style={styles.pageText}>Page {currentPage + 1} of {totalPages}</Text>
      </View>

      <FlatList
        data={levels}
        keyExtractor={(item) => item.toString()}
        renderItem={renderLevelItem}
        numColumns={COLUMNS}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
      />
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
  headerTitle: {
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
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  paginationButton: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
  },
  paginationButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  paginationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pageIndicator: {
    alignItems: 'center',
    marginBottom: 10,
  },
  pageText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  levelItem: {
    width: ITEM_SIZE,
    alignItems: 'center',
  },
  levelCircle: {
    width: ITEM_SIZE - 10,
    height: ITEM_SIZE - 10,
    borderRadius: (ITEM_SIZE - 10) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  lockedLevel: {
    shadowOpacity: 0,
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  specialLevelNumber: {
    color: '#0F1419',
  },
  starsContainer: {
    flexDirection: 'row',
    marginTop: 5,
    gap: 2,
  },
});
