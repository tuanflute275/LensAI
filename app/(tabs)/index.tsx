import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Card } from '../../src/components/common/Card';

const { width } = Dimensions.get('window');

const QUICK_ACTIONS = [
  { icon: 'camera', label: 'AI Camera', color: Colors.primary, route: '/camera' },
  { icon: 'images', label: 'Phân tích ảnh', color: Colors.accent, route: '/photo/analyze' },
  { icon: 'body', label: 'Tư thế', color: '#22C55E', route: '/pose' },
  { icon: 'color-wand', label: 'Chỉnh sửa', color: Colors.warning, route: '/edit' },
] as const;

const TIPS = [
  { title: 'Rule of Thirds', desc: 'Đặt chủ thể vào vị trí 1/3 để tạo bố cục cân đối.', icon: '📐' },
  { title: 'Ánh sáng tự nhiên', desc: 'Chụp lúc golden hour (1h sau bình minh, 1h trước hoàng hôn).', icon: '☀️' },
  { title: 'Góc máy thấp', desc: 'Giúp người thấp trông cao hơn và tạo cảm giác ấn tượng.', icon: '📱' },
  { title: 'Background sạch', desc: 'Nền đơn giản giúp chủ thể nổi bật hơn.', icon: '🎯' },
];

export default function HomeScreen() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SafeAreaView edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting} 👋</Text>
              <Text style={styles.title}>LensAI</Text>
              <Text style={styles.subtitle}>Trợ lý nhiếp ảnh AI của bạn</Text>
            </View>
            <TouchableOpacity style={styles.avatarButton} onPress={() => router.push('/profile')}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.avatar}>
                <Ionicons name="person" size={20} color={Colors.textPrimary} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Hero CTA */}
          <TouchableOpacity onPress={() => router.push('/camera')} activeOpacity={0.9} style={styles.heroButton}>
            <LinearGradient
              colors={['#1C1C30', '#252545']}
              style={styles.hero}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <LinearGradient
                colors={Colors.gradientPrimary}
                style={styles.heroIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="camera" size={32} color={Colors.textPrimary} />
              </LinearGradient>
              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Mở AI Camera</Text>
                <Text style={styles.heroDesc}>Nhận hướng dẫn chụp ảnh realtime</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Tác vụ nhanh</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.actionItem}
                onPress={() => router.push(action.route as any)}
                activeOpacity={0.8}
              >
                <Card style={styles.actionCard} padding={3}>
                  <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
                    <Ionicons name={action.icon as any} size={22} color={action.color} />
                  </View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </Card>
              </TouchableOpacity>
            ))}
          </View>

          {/* Today's tip */}
          <Text style={styles.sectionTitle}>Mẹo nhiếp ảnh hôm nay</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tipsRow}
          >
            {TIPS.map((tip) => (
              <Card key={tip.title} style={styles.tipCard} padding={4}>
                <Text style={styles.tipEmoji}>{tip.icon}</Text>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipDesc}>{tip.desc}</Text>
              </Card>
            ))}
          </ScrollView>

          {/* Spacer for tab bar */}
          <View style={{ height: 100 }} />
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing[5] },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: Spacing[4],
    paddingBottom: Spacing[6],
  },
  greeting: { ...Typography.bodySmall, color: Colors.textMuted },
  title: { ...Typography.displayMedium, color: Colors.textPrimary, marginTop: 2 },
  subtitle: { ...Typography.bodyMedium, color: Colors.textSecondary, marginTop: 2 },

  avatarButton: {},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroButton: { marginBottom: Spacing[6] },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing[4],
    borderRadius: BorderRadius['2xl'],
    gap: Spacing[4],
    borderWidth: 1,
    borderColor: 'rgba(123,108,246,0.3)',
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { flex: 1 },
  heroTitle: { ...Typography.headlineSmall, color: Colors.textPrimary },
  heroDesc: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },

  sectionTitle: {
    ...Typography.headlineSmall,
    color: Colors.textPrimary,
    marginBottom: Spacing[3],
  },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[3],
    marginBottom: Spacing[6],
  },
  actionItem: { width: (width - Spacing[5] * 2 - Spacing[3] * 3) / 4 },
  actionCard: { alignItems: 'center', gap: Spacing[2] },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { ...Typography.labelSmall, color: Colors.textSecondary, textAlign: 'center' },

  tipsRow: { gap: Spacing[3], paddingBottom: Spacing[2] },
  tipCard: { width: 180, gap: Spacing[2] },
  tipEmoji: { fontSize: 28 },
  tipTitle: { ...Typography.titleMedium, color: Colors.textPrimary },
  tipDesc: { ...Typography.bodySmall, color: Colors.textSecondary },
});
