import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Card } from '../../src/components/common/Card';
import type { Pose, PoseCategory } from '../../src/types/photo';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing[5] * 2 - Spacing[3]) / 2;

// Static pose data (replace with API when backend ready)
const CATEGORIES: PoseCategory[] = [
  { id: 'all', name: 'All', nameVi: 'Tất cả', icon: '✨', description: '' },
  { id: 'portrait', name: 'Portrait', nameVi: 'Chân dung', icon: '👤', description: '' },
  { id: 'full-body', name: 'Full Body', nameVi: 'Toàn thân', icon: '🧍', description: '' },
  { id: 'outdoor', name: 'Outdoor', nameVi: 'Ngoài trời', icon: '🌳', description: '' },
  { id: 'cafe', name: 'Cafe', nameVi: 'Quán cafe', icon: '☕', description: '' },
  { id: 'couple', name: 'Couple', nameVi: 'Đôi', icon: '👫', description: '' },
  { id: 'fashion', name: 'Fashion', nameVi: 'Thời trang', icon: '👗', description: '' },
];

const POSES: Pose[] = [
  {
    id: '1',
    categoryId: 'portrait',
    name: 'Classic Chin Lift',
    nameVi: 'Nâng cằm cổ điển',
    imageUrl: '',
    description: 'Look slightly up and to the side, lift chin gently.',
    descriptionVi: 'Nhìn nhẹ lên và nghiêng sang một bên, nâng cằm nhẹ.',
    instructions: [
      { step: 1, body: 'head', instruction: 'Tilt head slightly to left at 15°', instructionVi: 'Nghiêng đầu nhẹ sang trái 15°' },
      { step: 2, body: 'face', instruction: 'Lift chin slightly', instructionVi: 'Nâng cằm lên nhẹ' },
      { step: 3, body: 'body', instruction: 'Turn body 30° to camera', instructionVi: 'Xoay người 30° về phía máy ảnh' },
    ],
    cameraAngle: 'Eye level or slightly below',
    cameraAngleVi: 'Ngang mắt hoặc hơi thấp hơn',
    difficulty: 'easy',
    tags: ['portrait', 'classic'],
  },
  {
    id: '2',
    categoryId: 'full-body',
    name: 'S-Curve Stand',
    nameVi: 'Đứng đường cong S',
    imageUrl: '',
    description: 'Create a natural S-curve by shifting weight to one leg.',
    descriptionVi: 'Tạo đường cong S tự nhiên bằng cách dồn trọng lượng vào một chân.',
    instructions: [
      { step: 1, body: 'feet', instruction: 'Shift weight to right leg', instructionVi: 'Dồn trọng lượng vào chân phải' },
      { step: 2, body: 'body', instruction: 'Pop hip to right', instructionVi: 'Đẩy hông sang phải' },
      { step: 3, body: 'hands', instruction: 'Hand on hip or casual hang', instructionVi: 'Tay chống hông hoặc thả tự nhiên' },
    ],
    cameraAngle: 'Slightly below eye level, full body',
    cameraAngleVi: 'Hơi thấp hơn mắt, chụp toàn thân',
    difficulty: 'easy',
    tags: ['full-body', 'feminine'],
  },
  {
    id: '3',
    categoryId: 'cafe',
    name: 'Coffee Moment',
    nameVi: 'Khoảnh khắc cà phê',
    imageUrl: '',
    description: 'Sit at angle, look into cup or out window.',
    descriptionVi: 'Ngồi nghiêng, nhìn vào ly hoặc nhìn ra cửa sổ.',
    instructions: [
      { step: 1, body: 'body', instruction: 'Sit at 45° to camera', instructionVi: 'Ngồi góc 45° với máy ảnh' },
      { step: 2, body: 'hands', instruction: 'Hold cup with both hands', instructionVi: 'Cầm ly bằng hai tay' },
      { step: 3, body: 'face', instruction: 'Look at cup or slightly away', instructionVi: 'Nhìn vào ly hoặc nhìn sang một bên' },
    ],
    cameraAngle: 'Eye level, slightly to the side',
    cameraAngleVi: 'Ngang mắt, hơi sang một bên',
    difficulty: 'easy',
    tags: ['cafe', 'casual'],
  },
  {
    id: '4',
    categoryId: 'outdoor',
    name: 'Walking Natural',
    nameVi: 'Đi bộ tự nhiên',
    imageUrl: '',
    description: 'Walk naturally toward camera, look slightly past it.',
    descriptionVi: 'Đi về phía máy ảnh tự nhiên, nhìn hơi ngoài ống kính.',
    instructions: [
      { step: 1, body: 'body', instruction: 'Walk at natural pace', instructionVi: 'Đi bộ với tốc độ tự nhiên' },
      { step: 2, body: 'head', instruction: 'Look slightly past the camera', instructionVi: 'Nhìn hơi ra ngoài ống kính' },
      { step: 3, body: 'hands', instruction: 'Swing arms naturally', instructionVi: 'Vung tay tự nhiên' },
    ],
    cameraAngle: 'Low angle, full body',
    cameraAngleVi: 'Góc thấp, chụp toàn thân',
    difficulty: 'medium',
    tags: ['outdoor', 'dynamic'],
  },
  {
    id: '5',
    categoryId: 'couple',
    name: 'The Lean',
    nameVi: 'Tựa đầu vào vai',
    imageUrl: '',
    description: 'One person leans head on the other\'s shoulder.',
    descriptionVi: 'Một người tựa đầu vào vai người kia.',
    instructions: [
      { step: 1, body: 'body', instruction: 'Stand close together', instructionVi: 'Đứng gần nhau' },
      { step: 2, body: 'head', instruction: 'Shorter person leans head on shoulder', instructionVi: 'Người thấp hơn tựa đầu vào vai người kia' },
      { step: 3, body: 'hands', instruction: 'Wrap arms naturally', instructionVi: 'Vòng tay tự nhiên' },
    ],
    cameraAngle: 'Eye level, slight angle',
    cameraAngleVi: 'Ngang mắt, hơi nghiêng',
    difficulty: 'easy',
    tags: ['couple', 'romantic'],
  },
  {
    id: '6',
    categoryId: 'fashion',
    name: 'Power Stance',
    nameVi: 'Tư thế quyền lực',
    imageUrl: '',
    description: 'Wide stance, hands in pockets, confident look.',
    descriptionVi: 'Đứng rộng hai chân, tay trong túi, ánh nhìn tự tin.',
    instructions: [
      { step: 1, body: 'feet', instruction: 'Stand with feet shoulder-width apart', instructionVi: 'Đứng hai chân rộng bằng vai' },
      { step: 2, body: 'hands', instruction: 'Thumbs in pockets', instructionVi: 'Cho ngón cái vào túi' },
      { step: 3, body: 'head', instruction: 'Chin parallel to ground, direct gaze', instructionVi: 'Cằm song song mặt đất, nhìn thẳng vào máy' },
    ],
    cameraAngle: 'Slightly below eye level',
    cameraAngleVi: 'Hơi thấp hơn mắt',
    difficulty: 'easy',
    tags: ['fashion', 'confident'],
  },
];

interface PoseDetailModalProps {
  pose: Pose | null;
  onClose: () => void;
}

function PoseDetailModal({ pose, onClose }: PoseDetailModalProps) {
  if (!pose) return null;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={modalStyles.container}>
        <View style={modalStyles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={modalStyles.title}>{pose.nameVi}</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={modalStyles.content} showsVerticalScrollIndicator={false}>
          {/* Pose placeholder */}
          <View style={modalStyles.posePreview}>
            <Ionicons name="body-outline" size={80} color={Colors.textMuted} />
            <Text style={modalStyles.previewLabel}>Minh họa tư thế</Text>
          </View>

          <View style={modalStyles.section}>
            <Text style={modalStyles.sectionTitle}>Mô tả</Text>
            <Text style={modalStyles.desc}>{pose.descriptionVi}</Text>
          </View>

          <View style={modalStyles.section}>
            <Text style={modalStyles.sectionTitle}>Góc máy</Text>
            <View style={modalStyles.cameraAngle}>
              <Ionicons name="phone-portrait-outline" size={18} color={Colors.accent} />
              <Text style={modalStyles.cameraAngleText}>{pose.cameraAngleVi}</Text>
            </View>
          </View>

          <View style={modalStyles.section}>
            <Text style={modalStyles.sectionTitle}>Hướng dẫn từng bước</Text>
            {pose.instructions.map((inst) => (
              <View key={inst.step} style={modalStyles.step}>
                <View style={modalStyles.stepNum}>
                  <Text style={modalStyles.stepNumText}>{inst.step}</Text>
                </View>
                <Text style={modalStyles.stepText}>{inst.instructionVi}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        <View style={modalStyles.footer}>
          <TouchableOpacity style={modalStyles.tryBtn} onPress={() => { onClose(); }}>
            <Text style={modalStyles.tryBtnText}>📸 Thử tư thế này</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function PoseScreen() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPose, setSelectedPose] = useState<Pose | null>(null);

  const filtered = selectedCategory === 'all'
    ? POSES
    : POSES.filter((p) => p.categoryId === selectedCategory);

  const difficultyColor = (d: Pose['difficulty']) => ({
    easy: Colors.success,
    medium: Colors.warning,
    hard: Colors.error,
  }[d]);

  const difficultyLabel = (d: Pose['difficulty']) => ({
    easy: 'Dễ',
    medium: 'Trung bình',
    hard: 'Khó',
  }[d]);

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Tư thế chụp ảnh</Text>
          <Text style={styles.subtitle}>{POSES.length} tư thế · AI gợi ý</Text>
        </View>

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={[styles.catLabel, selectedCategory === cat.id && styles.catLabelActive]}>
                {cat.nameVi}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>

      {/* Pose grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.poseCard}
            onPress={() => setSelectedPose(item)}
            activeOpacity={0.85}
          >
            <Card style={styles.card} padding={3}>
              <View style={styles.posePlaceholder}>
                <Ionicons name="body-outline" size={40} color={Colors.textMuted} />
              </View>
              <Text style={styles.poseName}>{item.nameVi}</Text>
              <View style={styles.poseFooter}>
                <View style={[styles.diffBadge, { backgroundColor: `${difficultyColor(item.difficulty)}20` }]}>
                  <Text style={[styles.diffText, { color: difficultyColor(item.difficulty) }]}>
                    {difficultyLabel(item.difficulty)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
              </View>
            </Card>
          </TouchableOpacity>
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <PoseDetailModal pose={selectedPose} onClose={() => setSelectedPose(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  header: { paddingHorizontal: Spacing[5], paddingTop: Spacing[4], paddingBottom: Spacing[3] },
  title: { ...Typography.displayMedium, color: Colors.textPrimary },
  subtitle: { ...Typography.bodySmall, color: Colors.textMuted, marginTop: 2 },
  categories: { paddingHorizontal: Spacing[5], gap: Spacing[2], paddingBottom: Spacing[4] },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1],
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1.5],
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.bgSurface,
  },
  catChipActive: { backgroundColor: `${Colors.primary}20`, borderColor: Colors.primary },
  catIcon: { fontSize: 14 },
  catLabel: { ...Typography.labelMedium, color: Colors.textSecondary },
  catLabelActive: { color: Colors.primary },
  row: { gap: Spacing[3], paddingHorizontal: Spacing[5] },
  list: { paddingTop: Spacing[2] },
  poseCard: { flex: 1 },
  card: { gap: Spacing[2] },
  posePlaceholder: {
    height: 120,
    backgroundColor: Colors.bgElevated,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poseName: { ...Typography.titleMedium, color: Colors.textPrimary },
  poseFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  diffBadge: { paddingHorizontal: Spacing[2], paddingVertical: 2, borderRadius: BorderRadius.sm },
  diffText: { ...Typography.labelSmall },
});

const modalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgDark },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing[5],
    paddingTop: Spacing[6],
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgSurface,
  },
  title: { ...Typography.headlineMedium, color: Colors.textPrimary },
  content: { flex: 1, padding: Spacing[5] },
  posePreview: {
    height: 220,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[6],
    gap: Spacing[2],
  },
  previewLabel: { ...Typography.labelMedium, color: Colors.textMuted },
  section: { marginBottom: Spacing[6] },
  sectionTitle: { ...Typography.headlineSmall, color: Colors.textPrimary, marginBottom: Spacing[3] },
  desc: { ...Typography.bodyLarge, color: Colors.textSecondary },
  cameraAngle: { flexDirection: 'row', alignItems: 'center', gap: Spacing[2] },
  cameraAngleText: { ...Typography.bodyMedium, color: Colors.accent },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing[3], marginBottom: Spacing[3] },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Colors.primary}30`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { ...Typography.labelMedium, color: Colors.primary, fontWeight: '700' },
  stepText: { ...Typography.bodyMedium, color: Colors.textSecondary, flex: 1, lineHeight: 22 },
  footer: { padding: Spacing[5], paddingBottom: Spacing[8] },
  tryBtn: {
    backgroundColor: Colors.primary,
    padding: Spacing[4],
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  tryBtnText: { ...Typography.labelLarge, color: Colors.textPrimary, fontWeight: '700' },
});
