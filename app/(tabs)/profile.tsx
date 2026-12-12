import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Card } from '../../src/components/common/Card';
import { useAuthStore } from '../../src/stores/authStore';

interface SettingRowProps {
  icon: string;
  label: string;
  value?: string;
  toggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  onPress?: () => void;
  dangerous?: boolean;
}

function SettingRow({ icon, label, value, toggle, toggleValue, onToggle, onPress, dangerous }: SettingRowProps) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress && !toggle}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIcon, { backgroundColor: dangerous ? `${Colors.error}20` : Colors.bgSurface }]}>
        <Ionicons name={icon as any} size={18} color={dangerous ? Colors.error : Colors.textSecondary} />
      </View>
      <Text style={[styles.settingLabel, dangerous && styles.dangerLabel]}>{label}</Text>
      <View style={styles.settingRight}>
        {value && <Text style={styles.settingValue}>{value}</Text>}
        {toggle && (
          <Switch
            value={toggleValue}
            onValueChange={onToggle}
            trackColor={{ false: Colors.bgSurface, true: `${Colors.primary}80` }}
            thumbColor={toggleValue ? Colors.primary : Colors.textMuted}
          />
        )}
        {onPress && !toggle && (
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const [showGrid, setShowGrid] = React.useState(true);
  const [haptics, setHaptics] = React.useState(true);
  const [autoAnalyze, setAutoAnalyze] = React.useState(true);
  const [saveToLibrary, setSaveToLibrary] = React.useState(true);

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: logout },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Xóa tài khoản',
      'Toàn bộ dữ liệu của bạn sẽ bị xóa vĩnh viễn. Không thể khôi phục.',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa tài khoản', style: 'destructive', onPress: () => Alert.alert('Chức năng đang phát triển') },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SafeAreaView edges={['top']}>
          <View style={styles.header}>
            <Text style={styles.title}>Hồ sơ</Text>
          </View>
        </SafeAreaView>

        {/* Profile card */}
        <Card elevated style={styles.profileCard} padding={5}>
          <LinearGradient colors={Colors.gradientPrimary} style={styles.avatar}>
            <Ionicons name="person" size={32} color={Colors.textPrimary} />
          </LinearGradient>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name ?? 'Người dùng'}</Text>
            <Text style={styles.profileEmail}>{user?.email ?? 'Chưa đăng nhập'}</Text>
          </View>
          {!user && (
            <TouchableOpacity style={styles.loginBadge}>
              <Text style={styles.loginBadgeText}>Đăng nhập</Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Ảnh đã chụp', value: user?.stats.totalPhotos ?? 0 },
            { label: 'Đã phân tích', value: user?.stats.totalAnalyses ?? 0 },
            { label: 'Điểm TB', value: user?.stats.averageScore ?? '—' },
          ].map((s) => (
            <Card key={s.label} style={styles.statCard} padding={3}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Camera settings */}
        <Text style={styles.sectionTitle}>Camera</Text>
        <Card style={styles.settingsCard} padding={0}>
          <SettingRow
            icon="grid-outline"
            label="Hiển thị lưới"
            toggle
            toggleValue={showGrid}
            onToggle={setShowGrid}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="phone-portrait-outline"
            label="Rung phản hồi"
            toggle
            toggleValue={haptics}
            onToggle={setHaptics}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="eye-outline"
            label="Tự động phân tích"
            toggle
            toggleValue={autoAnalyze}
            onToggle={setAutoAnalyze}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="save-outline"
            label="Tự động lưu ảnh"
            toggle
            toggleValue={saveToLibrary}
            onToggle={setSaveToLibrary}
          />
        </Card>

        {/* App settings */}
        <Text style={styles.sectionTitle}>Ứng dụng</Text>
        <Card style={styles.settingsCard} padding={0}>
          <SettingRow
            icon="language-outline"
            label="Ngôn ngữ"
            value="Tiếng Việt"
            onPress={() => Alert.alert('Sắp ra mắt', 'Hỗ trợ tiếng Anh sẽ sớm được thêm vào.')}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="information-circle-outline"
            label="Phiên bản"
            value="1.0.0"
          />
          <View style={styles.divider} />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Chính sách bảo mật"
            onPress={() => {}}
          />
        </Card>

        {/* Danger zone */}
        <Text style={styles.sectionTitle}>Tài khoản</Text>
        <Card style={styles.settingsCard} padding={0}>
          <SettingRow
            icon="log-out-outline"
            label="Đăng xuất"
            onPress={handleLogout}
            dangerous
          />
          <View style={styles.divider} />
          <SettingRow
            icon="trash-outline"
            label="Xóa tài khoản"
            onPress={handleDeleteAccount}
            dangerous
          />
        </Card>

        <Text style={styles.footer}>LensAI · Phiên bản 1.0.0 · Mọi dữ liệu ảnh của bạn được bảo mật</Text>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  content: { paddingHorizontal: Spacing[5] },
  header: { paddingTop: Spacing[4], paddingBottom: Spacing[4] },
  title: { ...Typography.displayMedium, color: Colors.textPrimary },

  profileCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing[4], marginBottom: Spacing[5] },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { flex: 1 },
  profileName: { ...Typography.headlineMedium, color: Colors.textPrimary },
  profileEmail: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  loginBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1.5],
    borderRadius: BorderRadius.full,
  },
  loginBadgeText: { ...Typography.labelMedium, color: Colors.textPrimary },

  statsRow: { flexDirection: 'row', gap: Spacing[3], marginBottom: Spacing[6] },
  statCard: { flex: 1, alignItems: 'center', gap: Spacing[1] },
  statValue: { ...Typography.headlineLarge, color: Colors.primary },
  statLabel: { ...Typography.caption, color: Colors.textMuted, textAlign: 'center' },

  sectionTitle: {
    ...Typography.headlineSmall,
    color: Colors.textPrimary,
    marginBottom: Spacing[3],
    marginTop: Spacing[2],
  },

  settingsCard: {
    marginBottom: Spacing[5],
    overflow: 'hidden',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1 },
  dangerLabel: { color: Colors.error },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2] },
  settingValue: { ...Typography.bodySmall, color: Colors.textMuted },
  divider: { height: 1, backgroundColor: Colors.bgSurface, marginLeft: 56 },

  footer: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing[2],
    marginBottom: Spacing[4],
  },
});
