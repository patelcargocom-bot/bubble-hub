import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useGame } from '@/hooks/useGameState';
import { COLORS } from '@/constants/theme';
import { Volume2, Vibrate, Bell, Info, HelpCircle, Shield, ChevronRight } from 'lucide-react-native';

export default function SettingsScreen() {
  const { totalCoins, currentLevel } = useGame();
  const router = useRouter();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const SettingRow = ({
    icon,
    title,
    subtitle,
    value,
    onToggle,
    onPress,
    isToggle = true,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    value?: boolean;
    onToggle?: (value: boolean) => void;
    onPress?: () => void;
    isToggle?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={isToggle}
      activeOpacity={isToggle ? 1 : 0.7}
    >
      <View style={styles.settingIconContainer}>{icon}</View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {isToggle ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: '#333', true: COLORS.primary }}
          thumbColor={value ? COLORS.warning : '#f4f3f4'}
        />
      ) : (
        <ChevronRight color={COLORS.textSecondary} size={20} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Settings</Text>

        <SettingRow
          icon={<Volume2 color={COLORS.accent} size={22} />}
          title="Sound Effects"
          subtitle="Enable game sounds"
          value={soundEnabled}
          onToggle={setSoundEnabled}
        />

        <SettingRow
          icon={<Vibrate color={COLORS.warning} size={22} />}
          title="Vibration"
          subtitle="Haptic feedback on actions"
          value={vibrationEnabled}
          onToggle={setVibrationEnabled}
        />

        <SettingRow
          icon={<Bell color={COLORS.bubbles.pink} size={22} />}
          title="Notifications"
          subtitle="Daily reminders"
          value={notificationsEnabled}
          onToggle={setNotificationsEnabled}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Information</Text>

        <SettingRow
          icon={<Info color={COLORS.bubbles.blue} size={22} />}
          title="About Bubble Hub"
          subtitle="Version 1.0.0"
          isToggle={false}
          onPress={() => {
            Alert.alert(
              'Bubble Hub',
              'Pop, Blast and Conquer 500 Levels!\n\nVersion 1.0.0\nDeveloped with love',
              [{ text: 'OK' }]
            );
          }}
        />

        <SettingRow
          icon={<HelpCircle color={COLORS.success} size={22} />}
          title="How to Play"
          subtitle="Game instructions"
          isToggle={false}
          onPress={() => {
            Alert.alert(
              'How to Play',
              '1. Aim and shoot bubbles from the bottom\n2. Match 3 or more bubbles of same color\n3. Pop all bubbles to complete the level\n4. Use power-ups for special effects\n5. Earn stars based on your score',
              [{ text: 'Got it!' }]
            );
          }}
        />

        <SettingRow
          icon={<Shield color={COLORS.primary} size={22} />}
          title="Privacy Policy"
          subtitle="Your data is safe"
          isToggle={false}
          onPress={() => {
            Alert.alert(
              'Privacy Policy',
              'Your game progress and achievements are securely stored. We do not collect personal data.',
              [{ text: 'OK' }]
            );
          }}
        />
      </View>

      <View style={styles.gameInfo}>
        <Text style={styles.gameInfoText}>Current Level: {currentLevel}</Text>
        <Text style={styles.gameInfoText}>Coins: {totalCoins.toLocaleString()}</Text>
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
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
  },
  settingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  gameInfo: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 20,
  },
  gameInfoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
});
