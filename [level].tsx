import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  PanResponder,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS, BUBBLE_COLORS } from '@/constants/theme';
import { generateLevel, generateBubblesForLevel } from '@/utils/levelGenerator';
import {
  initializeGrid,
  calculateTrajectory,
  updateBubblePosition,
  checkCollision,
  findMatchingBubbles,
  findFloatingBubbles,
  snapToGrid,
  calculateScore,
  isGameOver,
  isLevelComplete,
  executeBombPowerUp,
  executeFirePowerUp,
  executeLineClearPowerUp,
  getStarRating,
  BUBBLE_RADIUS,
  BUBBLE_DIAMETER,
  GRID_OFFSET_Y,
  GAME_WIDTH,
  ROW_HEIGHT,
} from '@/utils/gameEngine';
import { Bubble, BubbleColor, ShootingBubble as ShootingBubbleType } from '@/types/game';
import { Pause, Home, Bomb, Rainbow, Flame, Minus, RotateCcw } from 'lucide-react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const GAME_AREA_HEIGHT = SCREEN_HEIGHT - 200;
const LAUNCHER_Y = GAME_AREA_HEIGHT - 60;

export default function GameScreen() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const levelNumber = parseInt(level || '1', 10);
  const router = useRouter();

  const {
    updateProgress,
    addCoins,
    usePowerUp,
    bombBubbles,
    rainbowBubbles,
    fireBubbles,
    lineClears,
  } = useGame();

  // Generate level config and initial bubbles
  const levelConfig = generateLevel(levelNumber);
  const initialBubbles = generateBubblesForLevel(levelConfig);

  // Game state
  const [bubbles, setBubbles] = useState<Bubble[]>(() => initializeGrid(initialBubbles));
  const [shootingBubble, setShootingBubble] = useState<ShootingBubbleType | null>(null);
  const [nextColor, setNextColor] = useState<BubbleColor>(
    levelConfig.colors[Math.floor(Math.random() * levelConfig.colors.length)]
  );
  const [currentColor, setCurrentColor] = useState<BubbleColor>(
    levelConfig.colors[Math.floor(Math.random() * levelConfig.colors.length)]
  );
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(levelConfig.movesRequired);
  const [combo, setCombo] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [aimAngle, setAimAngle] = useState(-Math.PI / 2);
  const [fallingBubbles, setFallingBubbles] = useState<Bubble[]>([]);
  const [selectedPowerUp, setSelectedPowerUp] = useState<'bomb' | 'rainbow' | 'fire' | 'lineClear' | null>(null);
  const [comboText, setComboText] = useState('');
  const [showCombo, setShowCombo] = useState(false);

  const animationRef = useRef<number | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for selected power-up
  useEffect(() => {
    if (selectedPowerUp) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [selectedPowerUp]);

  // Main game loop
  useEffect(() => {
    if (isPaused || isGameOver || isVictory) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const gameLoop = () => {
      if (shootingBubble && shootingBubble.isMoving) {
        // Update bubble position
        const updated = updateBubblePosition(shootingBubble, SCREEN_WIDTH, GRID_OFFSET_Y);

        // Check for collision
        const collision = checkCollision(updated, bubbles);

        if (collision || updated.y <= GRID_OFFSET_Y) {
          // Snap to grid
          const snapped = snapToGrid(updated, bubbles, SCREEN_WIDTH);

          const newBubble: Bubble = {
            id: `bubble-${Date.now()}-${Math.random()}`,
            row: snapped.row,
            col: snapped.col,
            color: updated.color,
            x: snapped.x,
            y: snapped.y,
            powerUp: updated.powerUp,
          };

          handleBubblePlacement(newBubble);
        } else {
          setShootingBubble(updated);
        }
      }

      // Update falling bubbles
      if (fallingBubbles.length > 0) {
        setFallingBubbles(prev =>
          prev
            .map(b => ({ ...b, y: b.y + 12 }))
            .filter(b => b.y < SCREEN_HEIGHT)
        );
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [shootingBubble, bubbles, isPaused, isGameOver, isVictory, fallingBubbles]);

  const handleBubblePlacement = (newBubble: Bubble) => {
    const allBubbles = [...bubbles, newBubble];
    let bubblesToPop: Bubble[] = [];

    // Handle power-ups
    if (newBubble.powerUp === 'bomb') {
      bubblesToPop = executeBombPowerUp(newBubble, allBubbles);
    } else if (newBubble.powerUp === 'fire') {
      bubblesToPop = executeFirePowerUp(newBubble, allBubbles, newBubble.color!);
    } else if (newBubble.powerUp === 'lineClear') {
      bubblesToPop = executeLineClearPowerUp(newBubble.row, allBubbles);
    } else if (newBubble.color === '#FFFFFF') {
      // Rainbow bubble - find best color to match
      // Skip match logic, just place it
      setBubbles(allBubbles);
      prepareNextBubble();
      checkGameState(allBubbles, moves - 1);
      return;
    } else {
      // Regular bubble - find matching bubbles
      const matching = findMatchingBubbles(newBubble, allBubbles);
      if (matching.length >= 3) {
        bubblesToPop = matching;
      }
    }

    if (bubblesToPop.length >= 3) {
      popBubbles(bubblesToPop, allBubbles);
    } else {
      setBubbles(allBubbles);
      prepareNextBubble();
      checkGameState(allBubbles, moves - 1);
    }
  };

  const popBubbles = (bubblesToPop: Bubble[], allBubbles: Bubble[]) => {
    const newCombo = combo + 1;
    setCombo(newCombo);

    if (newCombo >= 2) {
      setComboText(`${newCombo}x Combo!`);
      setShowCombo(true);
      setTimeout(() => setShowCombo(false), 1200);
    }

    // Mark bubbles as popped
    const poppedIds = new Set(bubblesToPop.map(b => b.id));
    const remainingBubbles = allBubbles.map(b =>
      poppedIds.has(b.id) ? { ...b, isPopped: true } : b
    );

    // Find floating bubbles
    const floating = findFloatingBubbles(remainingBubbles);
    const floatingIds = new Set(floating.map(b => b.id));

    // Create falling animation for floating bubbles
    if (floating.length > 0) {
      setFallingBubbles(prev => [
        ...prev,
        ...floating.map(b => ({ ...b, isFalling: true })),
      ]);
    }

    // Final bubbles after popping and removing floating
    const finalBubbles = remainingBubbles.filter(b => !floatingIds.has(b.id) && !poppedIds.has(b.id));

    // Calculate score
    const earnedScore = calculateScore(bubblesToPop.length, floating.length, newCombo);
    const earnedCoins = Math.floor(earnedScore / 20);

    setScore(prev => prev + earnedScore);
    setBubbles(finalBubbles);

    if (earnedCoins > 0) {
      addCoins(earnedCoins);
    }

    // Reset combo after delay
    setTimeout(() => setCombo(0), 2500);

    // Decrease moves and check state
    const newMoves = moves - 1;
    setMoves(newMoves);

    prepareNextBubble();
    checkGameState(finalBubbles, newMoves);
  };

  const prepareNextBubble = () => {
    setCurrentColor(nextColor);
    setNextColor(levelConfig.colors[Math.floor(Math.random() * levelConfig.colors.length)]);
    setShootingBubble(null);
    setSelectedPowerUp(null);
  };

  const checkGameState = (currentBubbles: Bubble[], remainingMoves: number) => {
    // Check for victory - all bubbles popped
    if (isLevelComplete(currentBubbles)) {
      handleVictory();
      return;
    }

    // Check for game over - bubbles too low or no moves
    const dangerY = LAUNCHER_Y - 80;
    const bubblesTooLow = currentBubbles.some(b => !b.isPopped && b.y > dangerY);

    if (bubblesTooLow || remainingMoves <= 0) {
      // Give some grace time for falling bubbles animation
      setTimeout(() => {
        if (isLevelComplete(bubbles)) {
          handleVictory();
        } else {
          handleGameOver();
        }
      }, 500);
    }
  };

  const handleVictory = () => {
    setIsVictory(true);
    const stars = getStarRating(score, levelConfig.targetScore);
    updateProgress(levelNumber, stars, score);

    const bonusCoins = stars * 100;
    addCoins(bonusCoins);
  };

  const handleGameOver = () => {
    setIsGameOver(true);
  };

  const shoot = (targetX: number, targetY: number) => {
    if (shootingBubble?.isMoving || isPaused || isGameOver || isVictory || moves <= 0) return;

    const startX = SCREEN_WIDTH / 2;
    const startY = LAUNCHER_Y;

    // Calculate trajectory
    const { vx, vy } = calculateTrajectory(startX, startY, targetX, targetY);

    // Use rainbow color for rainbow power-up, otherwise use current color
    const colorToUse = selectedPowerUp === 'rainbow' ? '#FFFFFF' : currentColor;

    const newShootingBubble: ShootingBubbleType = {
      x: startX,
      y: startY,
      color: colorToUse,
      powerUp: selectedPowerUp || undefined,
      vx,
      vy,
      isMoving: true,
    };

    setShootingBubble(newShootingBubble);

    // Use power-up if selected
    if (selectedPowerUp && selectedPowerUp !== 'rainbow') {
      usePowerUp(selectedPowerUp);
    } else if (selectedPowerUp === 'rainbow') {
      usePowerUp('rainbow');
    }

    setSelectedPowerUp(null);
  };

  // Touch handling for aiming and shooting
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touchX = evt.nativeEvent.locationX;
        const touchY = evt.nativeEvent.locationY;

        // Update aim angle
        const centerX = SCREEN_WIDTH / 2;
        const centerY = LAUNCHER_Y;
        const dx = touchX - centerX;
        const dy = touchY - centerY;
        let angle = Math.atan2(dy, dx);

        // Clamp angle to upwards direction
        if (angle > -Math.PI && angle < 0) {
          setAimAngle(angle);
        }
      },
      onPanResponderMove: (evt) => {
        const touchX = evt.nativeEvent.locationX;
        const touchY = evt.nativeEvent.locationY;

        const centerX = SCREEN_WIDTH / 2;
        const centerY = LAUNCHER_Y;
        const dx = touchX - centerX;
        const dy = touchY - centerY;
        let angle = Math.atan2(dy, dx);

        if (angle > -Math.PI && angle < 0) {
          setAimAngle(angle);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        const touchX = evt.nativeEvent.locationX;
        const touchY = evt.nativeEvent.locationY;

        // Only shoot if touched above launcher
        if (touchY < LAUNCHER_Y - 20) {
          shoot(touchX, touchY);
        }
      },
    })
  ).current;

  const renderAimLine = () => {
    const startX = SCREEN_WIDTH / 2;
    const startY = LAUNCHER_Y;
    const lineLength = 180;
    const endX = startX + Math.cos(aimAngle) * lineLength;
    const endY = startY + Math.sin(aimAngle) * lineLength;

    return (
      <View style={styles.aimLineContainer} pointerEvents="none">
        {/* Main aim line */}
        <View
          style={[
            styles.aimLine,
            {
              left: startX - 1,
              top: startY,
              width: 2,
              height: lineLength,
              transform: [{ rotate: `${aimAngle + Math.PI / 2}rad` }],
            },
          ]}
        />
        {/* Aim dots */}
        {[60, 120, 180].map((dist, idx) => {
          const dotX = startX + Math.cos(aimAngle) * dist;
          const dotY = startY + Math.sin(aimAngle) * dist;
          return (
            <View
              key={idx}
              style={[
                styles.aimDot,
                { left: dotX - 4, top: dotY - 4, opacity: 1 - idx * 0.25 },
              ]}
            />
          );
        })}
      </View>
    );
  };

  const selectPowerUp = (type: 'bomb' | 'rainbow' | 'fire' | 'lineClear') => {
    if (selectedPowerUp === type) {
      setSelectedPowerUp(null);
    } else {
      setSelectedPowerUp(type);
    }
  };

  const restartLevel = () => {
    setBubbles(initializeGrid(initialBubbles));
    setShootingBubble(null);
    setCurrentColor(levelConfig.colors[Math.floor(Math.random() * levelConfig.colors.length)]);
    setNextColor(levelConfig.colors[Math.floor(Math.random() * levelConfig.colors.length)]);
    setScore(0);
    setMoves(levelConfig.movesRequired);
    setCombo(0);
    setIsGameOver(false);
    setIsVictory(false);
    setFallingBubbles([]);
    setSelectedPowerUp(null);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.pauseButton}
          onPress={() => setIsPaused(true)}
        >
          <Pause color={COLORS.text} size={22} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.levelText}>Level {levelNumber}</Text>
          <Text style={styles.targetText}>Target: {levelConfig.targetScore}</Text>
        </View>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>{score.toLocaleString()}</Text>
        </View>
      </View>

      {/* Game area */}
      <View style={styles.gameArea} {...panResponder.panHandlers}>
        {/* Bubble grid */}
        <View style={styles.bubbleGrid}>
          {bubbles.filter(b => !b.isPopped).map(bubble => (
            <View
              key={bubble.id}
              style={[
                styles.bubble,
                {
                  left: bubble.x - BUBBLE_RADIUS,
                  top: bubble.y - BUBBLE_RADIUS,
                  backgroundColor: bubble.powerUp ? '#2D3748' : bubble.color,
                },
              ]}
            >
              {bubble.powerUp === 'bomb' && <Bomb color="white" size={22} />}
              {bubble.powerUp === 'rainbow' && <Rainbow color="white" size={22} />}
              {bubble.powerUp === 'fire' && <Flame color="white" size={22} />}
              {bubble.powerUp === 'lineClear' && <Minus color="white" size={22} />}
            </View>
          ))}

          {/* Falling bubbles */}
          {fallingBubbles.map((bubble, idx) => (
            <View
              key={`falling-${idx}`}
              style={[
                styles.bubble,
                {
                  left: bubble.x - BUBBLE_RADIUS,
                  top: bubble.y - BUBBLE_RADIUS,
                  backgroundColor: bubble.color,
                  opacity: 0.7,
                },
              ]}
            />
          ))}
        </View>

        {/* Aim line */}
        {renderAimLine()}

        {/* Shooting bubble */}
        {shootingBubble && (
          <View
            style={[
              styles.bubble,
              {
                left: shootingBubble.x - BUBBLE_RADIUS,
                top: shootingBubble.y - BUBBLE_RADIUS,
                backgroundColor: shootingBubble.color,
                zIndex: 100,
              },
            ]}
          />
        )}

        {/* Launcher */}
        <View style={styles.launcher}>
          <Animated.View
            style={[
              styles.launcherBubble,
              {
                backgroundColor: selectedPowerUp === 'rainbow' ? '#FFFFFF' : currentColor,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            {selectedPowerUp === 'bomb' && <Bomb color="white" size={22} />}
            {selectedPowerUp === 'rainbow' && <Rainbow color="#333" size={22} />}
            {selectedPowerUp === 'fire' && <Flame color="white" size={22} />}
            {selectedPowerUp === 'lineClear' && <Minus color="white" size={22} strokeWidth={3} />}
          </Animated.View>
        </View>

        {/* Next bubble preview */}
        <View style={styles.nextBubble}>
          <Text style={styles.nextLabel}>NEXT</Text>
          <View style={[styles.nextBubblePreview, { backgroundColor: nextColor }]} />
        </View>

        {/* Combo text */}
        {showCombo && (
          <Animated.Text style={styles.comboText}>{comboText}</Animated.Text>
        )}
      </View>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <View style={styles.movesContainer}>
          <Text style={styles.movesLabel}>MOVES</Text>
          <Text style={[styles.movesValue, moves <= 5 && styles.movesWarning]}>
            {moves}
          </Text>
        </View>

        {/* Power-ups */}
        <View style={styles.powerUpsRow}>
          <TouchableOpacity
            style={[
              styles.powerUpButton,
              selectedPowerUp === 'bomb' && styles.powerUpSelected,
              bombBubbles <= 0 && styles.powerUpDisabled,
            ]}
            onPress={() => bombBubbles > 0 && selectPowerUp('bomb')}
          >
            <Bomb color={selectedPowerUp === 'bomb' ? COLORS.text : COLORS.error} size={22} />
            <Text style={[styles.powerUpCount, { color: COLORS.error }]}>{bombBubbles}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.powerUpButton,
              selectedPowerUp === 'rainbow' && styles.powerUpSelected,
              rainbowBubbles <= 0 && styles.powerUpDisabled,
            ]}
            onPress={() => rainbowBubbles > 0 && selectPowerUp('rainbow')}
          >
            <Rainbow color={selectedPowerUp === 'rainbow' ? COLORS.text : '#00D9FF'} size={22} />
            <Text style={[styles.powerUpCount, { color: '#00D9FF' }]}>{rainbowBubbles}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.powerUpButton,
              selectedPowerUp === 'fire' && styles.powerUpSelected,
              fireBubbles <= 0 && styles.powerUpDisabled,
            ]}
            onPress={() => fireBubbles > 0 && selectPowerUp('fire')}
          >
            <Flame color={selectedPowerUp === 'fire' ? COLORS.text : COLORS.warning} size={22} />
            <Text style={[styles.powerUpCount, { color: COLORS.warning }]}>{fireBubbles}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.powerUpButton,
              selectedPowerUp === 'lineClear' && styles.powerUpSelected,
              lineClears <= 0 && styles.powerUpDisabled,
            ]}
            onPress={() => lineClears > 0 && selectPowerUp('lineClear')}
          >
            <Minus color={selectedPowerUp === 'lineClear' ? COLORS.text : COLORS.accent} size={22} strokeWidth={3} />
            <Text style={[styles.powerUpCount, { color: COLORS.accent }]}>{lineClears}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pause Modal */}
      {isPaused && (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>PAUSED</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setIsPaused(false)}>
              <Text style={styles.modalButtonText}>Resume</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} onPress={restartLevel}>
              <Text style={styles.modalButtonSecondaryText}>Restart</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => router.back()}>
              <Text style={styles.modalButtonSecondaryText}>Quit</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Game Over Modal */}
      {isGameOver && (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={[styles.modalTitle, styles.gameOverTitle]}>GAME OVER</Text>
            <Text style={styles.modalSubtitle}>Score: {score.toLocaleString()}</Text>
            <TouchableOpacity style={styles.modalButton} onPress={restartLevel}>
              <Text style={styles.modalButtonText}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.modalButtonSecondaryText}>Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Victory Modal */}
      {isVictory && (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={[styles.modalTitle, styles.victoryTitle]}>LEVEL COMPLETE!</Text>
            <Text style={styles.modalSubtitle}>Score: {score.toLocaleString()}</Text>

            {/* Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3].map(star => {
                const earned = star <= getStarRating(score, levelConfig.targetScore);
                return (
                  <Text
                    key={star}
                    style={[styles.starIcon, !earned && styles.starEmpty]}
                  >
                    ★
                  </Text>
                );
              })}
            </View>

            <Text style={styles.bonusText}>
              +{getStarRating(score, levelConfig.targetScore) * 100} Coins!
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => router.push(`/game/${levelNumber + 1}`)}
            >
              <Text style={styles.modalButtonText}>Next Level</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.modalButtonSecondaryText}>Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pauseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  levelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  targetText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    marginHorizontal: 0,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: 'rgba(255, 107, 53, 0.3)',
  },
  bubbleGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bubble: {
    position: 'absolute',
    width: BUBBLE_DIAMETER,
    height: BUBBLE_DIAMETER,
    borderRadius: BUBBLE_RADIUS,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  aimLineContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  aimLine: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 107, 53, 0.6)',
  },
  aimDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  launcher: {
    position: 'absolute',
    bottom: 50,
    left: SCREEN_WIDTH / 2 - BUBBLE_RADIUS,
    width: BUBBLE_DIAMETER,
    height: BUBBLE_DIAMETER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  launcherBubble: {
    width: BUBBLE_DIAMETER * 1.1,
    height: BUBBLE_DIAMETER * 1.1,
    borderRadius: BUBBLE_RADIUS * 1.1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    shadowColor: '#fff',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  nextBubble: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    alignItems: 'center',
  },
  nextLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  nextBubblePreview: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  comboText: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.gold,
    textShadowColor: COLORS.warning,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 30,
    backgroundColor: '#0F1419',
  },
  movesContainer: {
    alignItems: 'center',
  },
  movesLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  movesValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 2,
  },
  movesWarning: {
    color: COLORS.error,
  },
  powerUpsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  powerUpButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  powerUpSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(255, 107, 53, 0.25)',
  },
  powerUpDisabled: {
    opacity: 0.4,
  },
  powerUpCount: {
    position: 'absolute',
    bottom: 2,
    fontSize: 10,
    fontWeight: 'bold',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    alignItems: 'center',
    gap: 16,
    padding: 32,
    borderRadius: 24,
    backgroundColor: '#1A1F25',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 20,
  },
  modalTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    letterSpacing: 2,
  },
  gameOverTitle: {
    color: COLORS.error,
  },
  victoryTitle: {
    color: COLORS.success,
  },
  modalSubtitle: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  modalButton: {
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    marginTop: 8,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  modalButtonSecondary: {
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 20,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.textSecondary,
  },
  modalButtonSecondaryText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  starIcon: {
    fontSize: 48,
    color: COLORS.gold,
  },
  starEmpty: {
    color: '#3A3A3A',
  },
  bonusText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 8,
  },
});
