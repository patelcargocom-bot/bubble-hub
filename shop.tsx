import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/hooks/useGameState';
import { COLORS } from '@/constants/theme';
import { Coins, Bomb, Rainbow, Flame, Minus, ArrowLeft, ShoppingBag, Shield, Zap } from 'lucide-react-native';

const SHOP_ITEMS = [
  {
    id: 'bomb_pack',
    name: 'Bomb Pack',
    description: '5 Bomb Bubbles',
    type: 'bomb' as const,
    amount: 5,
    price: 500,
    icon: Bomb,
    color: COLORS.error,
  },
  {
    id: 'rainbow_pack',
    name: 'Rainbow Pack',
    description: '5 Rainbow Bubbles',
    type: 'rainbow' as const,
    amount: 5,
    price: 500,
    icon: Rainbow,
    color: COLORS.bubbles.cyan,
  },
  {
    id: 'fire_pack',
    name: 'Fire Pack',
    description: '5 Fire Bubbles',
    type: 'fire' as const,
    amount: 5,
    price: 500,
    icon: Flame,
    color: COLORS.warning,
  },
  {
    id: 'lineclear_pack',
    name: 'Line Clear Pack',
    description: '5 Line Clear Bubbles',
    type: 'lineClear' as const,
    amount: 5,
    price: 500,
    icon: Minus,
    color: COLORS.accent,
  },
  {
    id: 'mega_pack',
    name: 'Mega Power Pack',
    description: '3 of each power-up',
    type: 'mixed' as const,
    amount: 3,
    price: 1500,
    icon: Zap,
    color: COLORS.primary,
  },
  {
    id: 'starter_pack',
    name: 'Starter Pack',
    description: '1000 coins + 2 of each',
    type: 'starter' as const,
    coins: 1000,
    amount: 2,
    price: 2000,
    icon: ShoppingBag,
    color: COLORS.gold,
  },
];

const COIN_PACKS = [
  { id: 'coins_small', amount: 500, price: '$0.99', bonus: 0 },
  { id: 'coins_medium', amount: 1500, price: '$2.99', bonus: 200 },
  { id: 'coins_large', amount: 3500, price: '$4.99', bonus: 500 },
  { id: 'coins_mega', amount: 10000, price: '$9.99', bonus: 2000 },
];

export default function ShopScreen() {
  const router = useRouter();
  const {
    totalCoins,
    spendCoins,
    addCoins,
    addPowerUps,
    bombBubbles,
    rainbowBubbles,
    fireBubbles,
    lineClears,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'powerups' | 'coins'>('powerups');

  const handlePurchase = async (item: typeof SHOP_ITEMS[0]) => {
    if (totalCoins < item.price) {
      Alert.alert(
        'Not Enough Coins',
        `You need ${item.price} coins. Keep playing to earn more!`,
        [{ text: 'OK' }]
      );
      return;
    }

    const success = await spendCoins(item.price);

    if (success) {
      if (item.type === 'mixed') {
        await addPowerUps('bomb', item.amount);
        await addPowerUps('rainbow', item.amount);
        await addPowerUps('fire', item.amount);
        await addPowerUps('lineClear', item.amount);
      } else if (item.type === 'starter') {
        await addCoins(item.coins!);
        await addPowerUps('bomb', item.amount);
        await addPowerUps('rainbow', item.amount);
        await addPowerUps('fire', item.amount);
        await addPowerUps('lineClear', item.amount);
      } else if (item.type !== 'mixed' && item.type !== 'starter') {
        await addPowerUps(item.type, item.amount);
      }

      Alert.alert(
        'Purchase Successful!',
        `You received ${item.description}!`,
        [{ text: 'Great!' }]
      );
    }
  };

  const handleCoinPurchase = (pack: typeof COIN_PACKS[0]) => {
    Alert.alert(
      'Purchase Coins',
      `${pack.amount} coins (+${pack.bonus} bonus) for ${pack.price}\n\nIn-app purchases coming soon!`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Coming Soon', onPress: () => {} },
      ]
    );
  };

  const PowerUpInventory = ({
    title,
    count,
    color,
  }: {
    title: string;
    count: number;
    color: string;
  }) => (
    <View style={styles.inventoryItem}>
      <Text style={styles.inventoryTitle}>{title}</Text>
      <View style={[styles.inventoryBadge, { backgroundColor: color }]}>
        <Text style={styles.inventoryCount}>{count}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0F1419', '#1A1F25']} style={styles.background} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shop</Text>
        <View style={styles.coinsDisplay}>
          <Coins color={COLORS.gold} size={20} />
          <Text style={styles.coinsAmount}>{totalCoins.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.inventory}>
        <PowerUpInventory title="Bomb" count={bombBubbles} color={COLORS.error} />
        <PowerUpInventory title="Rainbow" count={rainbowBubbles} color={COLORS.bubbles.cyan} />
        <PowerUpInventory title="Fire" count={fireBubbles} color={COLORS.warning} />
        <PowerUpInventory title="Line Clear" count={lineClears} color={COLORS.accent} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'powerups' && styles.activeTab]}
          onPress={() => setActiveTab('powerups')}
        >
          <Text style={[styles.tabText, activeTab === 'powerups' && styles.activeTabText]}>
            Power-ups
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'coins' && styles.activeTab]}
          onPress={() => setActiveTab('coins')}
        >
          <Text style={[styles.tabText, activeTab === 'coins' && styles.activeTabText]}>
            Coins
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'powerups' ? (
          <>
            <Text style={styles.sectionTitle}>Power-Ups</Text>
            {SHOP_ITEMS.map((item) => {
              const IconComponent = item.icon;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.shopItem}
                  onPress={() => handlePurchase(item as any)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.itemIcon, { backgroundColor: item.color + '20' }]}>
                    <IconComponent color={item.color} size={28} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemDescription}>{item.description}</Text>
                  </View>
                  <View style={styles.priceContainer}>
                    <Coins color={COLORS.gold} size={16} />
                    <Text style={styles.priceText}>{item.price.toLocaleString()}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Coin Packs</Text>
            {COIN_PACKS.map((pack) => (
              <TouchableOpacity
                key={pack.id}
                style={styles.coinPack}
                onPress={() => handleCoinPurchase(pack)}
                activeOpacity={0.7}
              >
                <View style={styles.coinPackLeft}>
                  <Coins color={COLORS.gold} size={32} />
                  <View style={styles.coinPackInfo}>
                    <Text style={styles.coinAmount}>{pack.amount.toLocaleString()} Coins</Text>
                    {pack.bonus > 0 && (
                      <Text style={styles.bonusText}>+{pack.bonus} Bonus!</Text>
                    )}
                  </View>
                </View>
                <View style={styles.priceTag}>
                  <Text style={styles.priceTagText}>{pack.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <Text style={styles.comingSoon}>In-app purchases coming soon!</Text>
          </>
        )}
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
    justifyContent: 'space-between',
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
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  coinsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  coinsAmount: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: 'bold',
  },
  inventory: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 12,
    borderRadius: 12,
  },
  inventoryItem: {
    alignItems: 'center',
  },
  inventoryTitle: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  inventoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryCount: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  shopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  itemIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  coinPack: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.gold + '30',
  },
  coinPackLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinPackInfo: {
    marginLeft: 12,
  },
  coinAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  bonusText: {
    fontSize: 14,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  priceTag: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  priceTagText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  comingSoon: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 14,
  },
});
