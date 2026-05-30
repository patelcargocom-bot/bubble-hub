import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Bubble {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speed: number;
}

export default function SplashScreen() {
  const router = useRouter();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animationBubbles: Bubble[] = [];
    for (let i = 0; i < 15; i++) {
      animationBubbles.push({
        id: i,
        x: Math.random() * SCREEN_WIDTH,
        y: SCREEN_HEIGHT + Math.random() * 200,
        color: [
          COLORS.bubbles.red,
          COLORS.bubbles.orange,
          COLORS.bubbles.yellow,
          COLORS.bubbles.green,
          COLORS.bubbles.blue,
          COLORS.bubbles.pink,
        ][Math.floor(Math.random() * 6)],
        size: 20 + Math.random() * 30,
        speed: 1 + Math.random() * 2,
      });
    }
    setBubbles(animationBubbles);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setInterval(() => {
      setBubbles(prev =>
        prev.map(bubble => ({
          ...bubble,
          y: bubble.y - bubble.speed,
        })).filter(bubble => bubble.y > -50)
      );
    }, 50);

    const timeout = setTimeout(() => {
      router.replace('/(tabs)');
    }, 2500);

    return () => {
      clearTimeout(timeout);
      clearInterval(timer);
    };
  }, []);

  return (
    <LinearGradient
      colors={['#0F1419', '#1A1F25', '#0F1419']}
      style={styles.container}
    >
      {bubbles.map(bubble => (
        <View
          key={bubble.id}
          style={[
            styles.bubble,
            {
              left: bubble.x,
              top: bubble.y,
              width: bubble.size,
              height: bubble.size,
              borderRadius: bubble.size / 2,
              backgroundColor: bubble.color,
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <Text style={styles.logoIcon}>B</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.titleContainer,
          {
            opacity: logoAnim,
            transform: [
              {
                translateY: logoAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.title}>Bubble Hub</Text>
        <Text style={styles.tagline}>Pop, Blast and Conquer 500 Levels!</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubble: {
    position: 'absolute',
    opacity: 0.6,
    shadowColor: '#fff',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  logoContainer: {
    marginBottom: 30,
  },
  logoOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logoInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0F1419',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoIcon: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.text,
    textShadowColor: COLORS.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
