import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Card } from '../../src/components/common/Card';
import { ScoreIndicator, ScoreBar } from '../../src/components/camera/ScoreIndicator';
import { buildFullAnalysis } from '../../src/services/ai/recommendationEngine';
import type { AnalysisResult } from '../../src/types/ai';

const { width } = Dimensions.get('window');

function ScoreCircle({ score }: { score: number }) {
  const color =
    score >= 90 ? Colors.scoreExcellent :
    score >= 70 ? Colors.scoreGood :
    score >= 50 ? Colors.scoreFair :
    Colors.scorePoor;

  return (
    <View style={[circleStyles.outer, { borderColor: color }]}>
      <Text style={[circleStyles.score, { color }]}>{score}</Text>
      <Text style={circleStyles.label}>/ 100</Text>
    </View>
  );
}

export default function AnalyzeScreen() {
  const { uri } = useLocalSearchParams<{ uri?: string }>();
  const [imageUri, setImageUri] = useState<string | null>(uri ?? null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async (imgUri: string) => {
    setLoading(true);
    // ⚠️ MOCK: Replace with real API call or on-device ML when model is ready
    await new Promise((r) => setTimeout(r, 1200));
    const result = buildFullAnalysis({
      frameWidth: 1080,
      frameHeight: 1920,
      facePosition: { x: 0.3, y: 0.08, width: 0.4, height: 0.35, confidence: 0.9 },
      subjectBounds: { x: 0.1, y: 0.05, width: 0.8, height: 0.75 },
      horizonY: 0.65,
      pixelStats: {
        meanBrightness: 128,
        stdBrightness: 55,
        highlightRatio: 0.03,
        shadowRatio: 0.04,
      },
    });
    setAnalysis(result);
    setLoading(false);
  };

  useEffect(() => {
    if (imageUri) runAnalysis(imageUri);
  }, [imageUri]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setAnalysis(null);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Phân tích ảnh</Text>
          <TouchableOpacity onPress={pickImage}>
            <Ionicons name="images-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image */}
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            <Ionicons name="images-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.imagePickerText}>Chọn ảnh để phân tích</Text>
          </TouchableOpacity>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>AI đang phân tích ảnh...</Text>
          </View>
        )}

        {analysis && !loading && (
          <>
            {/* Overall score */}
            <Card elevated style={styles.overallCard} padding={5}>
              <ScoreCircle score={analysis.overallScore} />
              <View style={styles.overallInfo}>
                <Text style={styles.overallLabel}>Điểm tổng thể</Text>
                <Text style={styles.overallSub}>
                  {analysis.overallScore >= 80 ? '🌟 Xuất sắc' :
                   analysis.overallScore >= 65 ? '👍 Tốt' :
                   analysis.overallScore >= 50 ? '📈 Khá' : '⚠️ Cần cải thiện'}
                </Text>
              </View>
            </Card>

            {/* Score breakdown */}
            <Card style={styles.card} padding={4}>
              <Text style={styles.cardTitle}>Chi tiết điểm</Text>
              <View style={styles.scores}>
                <ScoreIndicator label="Bố cục" score={analysis.composition.overall} />
                <ScoreIndicator label="Ánh sáng" score={analysis.lighting.overall} />
                <ScoreIndicator label="Chất lượng" score={analysis.quality.overall} />
                {analysis.pose && (
                  <ScoreIndicator label="Tư thế" score={analysis.pose.overall} />
                )}
              </View>
            </Card>

            {/* Highlights */}
            {analysis.highlights.length > 0 && (
              <Card style={styles.card} padding={4}>
                <Text style={styles.cardTitle}>✅ Điểm tốt</Text>
                {analysis.highlights.map((h, i) => (
                  <View key={i} style={styles.listItem}>
                    <Text style={styles.listBullet}>•</Text>
                    <Text style={styles.listText}>{h}</Text>
                  </View>
                ))}
              </Card>
            )}

            {/* Improvements */}
            {analysis.improvements.length > 0 && (
              <Card style={styles.card} padding={4}>
                <Text style={styles.cardTitle}>💡 Có thể cải thiện</Text>
                {analysis.improvements.map((imp, i) => (
                  <View key={i} style={styles.listItem}>
                    <Text style={styles.listBullet}>•</Text>
                    <Text style={styles.listText}>{imp}</Text>
                  </View>
                ))}
              </Card>
            )}

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <Card style={styles.card} padding={4}>
                <Text style={styles.cardTitle}>📋 Hướng dẫn chụp lại</Text>
                {analysis.recommendations.slice(0, 4).map((rec, i) => (
                  <View key={i} style={styles.recItem}>
                    <View style={[
                      styles.recPriority,
                      { backgroundColor: rec.priority === 'high' ? `${Colors.error}20` : rec.priority === 'medium' ? `${Colors.warning}20` : `${Colors.success}20` },
                    ]}>
                      <Text style={[
                        styles.recPriorityText,
                        { color: rec.priority === 'high' ? Colors.error : rec.priority === 'medium' ? Colors.warning : Colors.success },
                      ]}>
                        {rec.priority === 'high' ? 'Quan trọng' : rec.priority === 'medium' ? 'Nên làm' : 'Tùy chọn'}
                      </Text>
                    </View>
                    <Text style={styles.recText}>{rec.message}</Text>
                  </View>
                ))}
              </Card>
            )}

            {/* Action buttons */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => router.push('/edit' as any)}
              >
                <Ionicons name="color-wand" size={18} color={Colors.textPrimary} />
                <Text style={styles.editBtnText}>Chỉnh sửa ảnh</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.retakeBtn}
                onPress={() => router.push('/camera' as any)}
              >
                <Ionicons name="camera" size={18} color={Colors.primary} />
                <Text style={styles.retakeBtnText}>Chụp lại</Text>
              </TouchableOpacity>
            </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[3],
  },
  headerTitle: { ...Typography.headlineMedium, color: Colors.textPrimary },
  content: { paddingHorizontal: Spacing[5], gap: Spacing[4] },

  image: { width: '100%', height: 280, borderRadius: BorderRadius['2xl'] },
  imagePicker: {
    height: 220,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.bgSurface,
    gap: Spacing[3],
  },
  imagePickerText: { ...Typography.bodyMedium, color: Colors.textMuted },

  loadingContainer: { alignItems: 'center', paddingVertical: Spacing[8], gap: Spacing[3] },
  loadingText: { ...Typography.bodyMedium, color: Colors.textSecondary },

  overallCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing[5] },
  overallInfo: { flex: 1 },
  overallLabel: { ...Typography.headlineMedium, color: Colors.textPrimary },
  overallSub: { ...Typography.bodyMedium, color: Colors.textSecondary, marginTop: Spacing[1] },

  card: {},
  cardTitle: { ...Typography.headlineSmall, color: Colors.textPrimary, marginBottom: Spacing[4] },
  scores: { gap: Spacing[4] },

  listItem: { flexDirection: 'row', gap: Spacing[2], marginBottom: Spacing[2] },
  listBullet: { ...Typography.bodyMedium, color: Colors.primary, marginTop: 1 },
  listText: { ...Typography.bodyMedium, color: Colors.textSecondary, flex: 1 },

  recItem: { gap: Spacing[1], marginBottom: Spacing[3] },
  recPriority: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing[2],
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  recPriorityText: { ...Typography.labelSmall },
  recText: { ...Typography.bodyMedium, color: Colors.textPrimary },

  actions: { flexDirection: 'row', gap: Spacing[3] },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    backgroundColor: Colors.primary,
    padding: Spacing[4],
    borderRadius: BorderRadius.full,
  },
  editBtnText: { ...Typography.labelLarge, color: Colors.textPrimary },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    backgroundColor: Colors.bgElevated,
    padding: Spacing[4],
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  retakeBtnText: { ...Typography.labelLarge, color: Colors.primary },
});

const circleStyles = StyleSheet.create({
  outer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: { fontSize: 26, fontWeight: '700', lineHeight: 30 },
  label: { ...Typography.caption, color: Colors.textMuted },
});
