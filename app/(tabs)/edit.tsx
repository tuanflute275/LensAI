import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { usePhotoStore } from '../../src/stores/photoStore';
import type { EditSettings } from '../../src/types/photo';

const { width } = Dimensions.get('window');

interface SliderRow {
  key: keyof EditSettings;
  label: string;
  min: number;
  max: number;
  step: number;
}

const ADJUSTMENTS: SliderRow[] = [
  { key: 'exposure', label: 'Phơi sáng', min: -1, max: 1, step: 0.05 },
  { key: 'brightness', label: 'Độ sáng', min: -1, max: 1, step: 0.05 },
  { key: 'contrast', label: 'Tương phản', min: -1, max: 1, step: 0.05 },
  { key: 'highlights', label: 'Vùng sáng', min: -1, max: 1, step: 0.05 },
  { key: 'shadows', label: 'Vùng tối', min: -1, max: 1, step: 0.05 },
  { key: 'saturation', label: 'Độ bão hòa', min: -1, max: 1, step: 0.05 },
  { key: 'temperature', label: 'Nhiệt độ màu', min: -1, max: 1, step: 0.05 },
  { key: 'sharpness', label: 'Độ sắc nét', min: 0, max: 1, step: 0.05 },
];

function EditSlider({
  row,
  value,
  onChange,
}: {
  row: SliderRow;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - row.min) / (row.max - row.min)) * 100;
  const isChanged = value !== 0;

  return (
    <View style={sliderStyles.container}>
      <View style={sliderStyles.labelRow}>
        <Text style={sliderStyles.label}>{row.label}</Text>
        <Text style={[sliderStyles.value, isChanged && sliderStyles.valueChanged]}>
          {value > 0 ? `+${(value * 100).toFixed(0)}` : (value * 100).toFixed(0)}
        </Text>
      </View>
      <View style={sliderStyles.track}>
        <View style={[sliderStyles.fill, { width: `${pct}%` }]} />
        <View style={[sliderStyles.thumb, { left: `${pct}%` }]} />
      </View>
      {/* Touch targets for ±step adjustments */}
      <View style={sliderStyles.buttons}>
        <TouchableOpacity
          style={sliderStyles.btn}
          onPress={() => onChange(Math.max(row.min, parseFloat((value - row.step).toFixed(2))))}
        >
          <Ionicons name="remove" size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={sliderStyles.btn}
          onPress={() => onChange(0)}
        >
          <Text style={sliderStyles.resetText}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={sliderStyles.btn}
          onPress={() => onChange(Math.min(row.max, parseFloat((value + row.step).toFixed(2))))}
        >
          <Ionicons name="add" size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function EditScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [showBefore, setShowBefore] = useState(false);
  const { editSettings, setEditSettings, resetEditSettings } = usePhotoStore();
  const [saving, setSaving] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      resetEditSettings();
    }
  };

  const handleAIEnhance = () => {
    // ⚠️ MOCK: Replace with real AI enhancement API call
    setEditSettings({
      exposure: 0.1,
      contrast: 0.15,
      brightness: 0.05,
      saturation: 0.1,
      highlights: -0.1,
      shadows: 0.15,
      sharpness: 0.2,
      temperature: 0.05,
    });
    Alert.alert('AI Enhance', 'Đã tối ưu ảnh tự động! (Demo — cần tích hợp model thật)');
  };

  const handleSave = async () => {
    if (!imageUri) return;
    setSaving(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(imageUri);
        Alert.alert('Đã lưu', 'Ảnh đã được lưu vào thư viện.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Chỉnh sửa ảnh</Text>
          {imageUri && (
            <TouchableOpacity onPress={resetEditSettings}>
              <Text style={styles.resetAll}>Reset tất cả</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image preview */}
        <View style={styles.preview}>
          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
              {/* Before/After toggle */}
              <TouchableOpacity
                style={styles.beforeAfterToggle}
                onPressIn={() => setShowBefore(true)}
                onPressOut={() => setShowBefore(false)}
              >
                <Text style={styles.beforeAfterText}>
                  {showBefore ? '◀ BEFORE' : 'AFTER ▶'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={styles.pickBtn} onPress={pickImage}>
              <Ionicons name="images-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.pickLabel}>Chọn ảnh để chỉnh sửa</Text>
            </TouchableOpacity>
          )}
        </View>

        {imageUri && (
          <>
            {/* AI Enhance */}
            <TouchableOpacity style={styles.aiBtn} onPress={handleAIEnhance} activeOpacity={0.85}>
              <Ionicons name="sparkles" size={20} color={Colors.textPrimary} />
              <Text style={styles.aiBtnText}>One-Tap AI Enhance ✨</Text>
            </TouchableOpacity>

            {/* Adjustments */}
            <View style={styles.adjustments}>
              {ADJUSTMENTS.map((row) => (
                <EditSlider
                  key={row.key}
                  row={row}
                  value={editSettings[row.key] as number}
                  onChange={(v) => setEditSettings({ [row.key]: v })}
                />
              ))}
            </View>

            {/* Save button */}
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              <Ionicons name="download-outline" size={20} color={Colors.textPrimary} />
              <Text style={styles.saveBtnText}>{saving ? 'Đang lưu...' : 'Lưu ảnh vào thư viện'}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[3],
  },
  title: { ...Typography.displayMedium, color: Colors.textPrimary },
  resetAll: { ...Typography.labelMedium, color: Colors.primary },
  content: { paddingHorizontal: Spacing[5] },

  preview: {
    height: 300,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    marginBottom: Spacing[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  pickBtn: { alignItems: 'center', gap: Spacing[3] },
  pickLabel: { ...Typography.bodyMedium, color: Colors.textMuted },

  beforeAfterToggle: {
    position: 'absolute',
    bottom: Spacing[3],
    right: Spacing[3],
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1],
    borderRadius: BorderRadius.full,
  },
  beforeAfterText: { ...Typography.labelSmall, color: Colors.textPrimary },

  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    backgroundColor: Colors.primary,
    padding: Spacing[4],
    borderRadius: BorderRadius.full,
    marginBottom: Spacing[5],
  },
  aiBtnText: { ...Typography.labelLarge, color: Colors.textPrimary, fontWeight: '700' },

  adjustments: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing[4],
    gap: Spacing[4],
    marginBottom: Spacing[4],
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    backgroundColor: Colors.bgElevated,
    padding: Spacing[4],
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.bgSurface,
  },
  saveBtnText: { ...Typography.labelLarge, color: Colors.textPrimary },
});

const sliderStyles = StyleSheet.create({
  container: { gap: Spacing[1] },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { ...Typography.labelMedium, color: Colors.textSecondary },
  value: { ...Typography.labelMedium, color: Colors.textMuted, fontVariant: ['tabular-nums'] },
  valueChanged: { color: Colors.primary },
  track: {
    height: 4,
    backgroundColor: Colors.bgSurface,
    borderRadius: 2,
    marginVertical: Spacing[1],
  },
  fill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  thumb: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.textPrimary,
    marginLeft: -6,
  },
  buttons: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: {
    paddingHorizontal: Spacing[2],
    paddingVertical: 2,
  },
  resetText: { ...Typography.labelSmall, color: Colors.textMuted },
});
