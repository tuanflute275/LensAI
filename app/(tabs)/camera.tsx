import React, { useRef, useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { CameraView, CameraType, FlashMode, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Typography } from '../../src/theme/typography';
import { CameraOverlay } from '../../src/components/camera/CameraOverlay';
import { useCameraStore } from '../../src/stores/cameraStore';
import { ANALYSIS_THROTTLE } from '../../src/constants/config';

const { width, height } = Dimensions.get('window');

export default function CameraScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const cameraRef = useRef<CameraView>(null);

  const {
    facing,
    flashMode,
    showGrid,
    showScores,
    realtimeAnalysis,
    isAnalyzing,
    toggleFacing,
    toggleGrid,
    toggleScores,
    setFlashMode,
    setRealtimeAnalysis,
    setIsAnalyzing,
    setCapturedUri,
  } = useCameraStore();

  const analysisTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Throttled frame analysis — MOCK until ML model integrated
  const analyzeFrame = useCallback(() => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    // ⚠️ MOCK: Replace with real ML inference when model is integrated
    setTimeout(() => {
      setRealtimeAnalysis({
        compositionScore: 72 + Math.round(Math.random() * 15),
        lightingScore: 68 + Math.round(Math.random() * 20),
        poseScore: 75 + Math.round(Math.random() * 15),
        framingScore: 65 + Math.round(Math.random() * 20),
        topInstruction: Math.random() > 0.5
          ? { type: 'composition', message: 'Di chuyển chủ thể sang phải một chút', messageEn: 'Move subject slightly to the right', priority: 'medium' }
          : null,
        isOptimal: false,
      });
      setIsAnalyzing(false);
    }, 150);
  }, [isAnalyzing]);

  // Start throttled analysis loop
  useEffect(() => {
    const interval = setInterval(analyzeFrame, ANALYSIS_THROTTLE.medium);
    return () => clearInterval(interval);
  }, [analyzeFrame]);

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (!photo) return;

      setCapturedUri(photo.uri);

      if (mediaPermission?.granted) {
        await MediaLibrary.saveToLibraryAsync(photo.uri);
      }

      router.push({ pathname: '/photo/analyze', params: { uri: photo.uri } });
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể chụp ảnh. Vui lòng thử lại.');
    }
  };

  const toggleFlash = () => {
    const modes: FlashMode[] = ['off', 'on', 'auto'];
    const current = modes.indexOf(flashMode as FlashMode);
    setFlashMode(modes[(current + 1) % modes.length] as FlashMode);
  };

  const flashIcon = flashMode === 'on' ? 'flash' : flashMode === 'auto' ? 'flash-outline' : 'flash-off';

  if (!cameraPermission) return <View style={styles.container} />;

  if (!cameraPermission.granted) {
    return (
      <View style={[styles.container, styles.permissionContainer]}>
        <Ionicons name="camera-outline" size={64} color={Colors.textMuted} />
        <Text style={styles.permissionTitle}>Cần quyền truy cập Camera</Text>
        <Text style={styles.permissionDesc}>
          LensAI cần quyền camera để hướng dẫn bạn chụp ảnh đẹp hơn.
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
          <Text style={styles.permissionButtonText}>Cho phép truy cập Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing as CameraType}
        flash={flashMode as FlashMode}
      />

      {/* Overlay */}
      <CameraOverlay
        analysis={realtimeAnalysis}
        showGrid={showGrid}
        showScores={showScores}
        frameWidth={width}
        frameHeight={height}
      />

      {/* Top controls */}
      <View style={styles.topControls}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.iconBtn} onPress={toggleFlash}>
            <Ionicons name={flashIcon as any} size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={toggleGrid}>
            <Ionicons name={showGrid ? 'grid' : 'grid-outline'} size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={toggleScores}>
            <Ionicons name="stats-chart" size={22} color={showScores ? Colors.primary : Colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom controls */}
      <View style={styles.bottomControls}>
        {/* Gallery button */}
        <TouchableOpacity
          style={styles.sideBtn}
          onPress={() => router.push('/photo/analyze')}
        >
          <Ionicons name="images-outline" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        {/* Shutter */}
        <TouchableOpacity style={styles.shutter} onPress={handleCapture} activeOpacity={0.85}>
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        {/* Flip camera */}
        <TouchableOpacity style={styles.sideBtn} onPress={toggleFacing}>
          <Ionicons name="camera-reverse-outline" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  permissionContainer: {
    backgroundColor: Colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing[8],
    gap: Spacing[4],
  },
  permissionTitle: { ...Typography.headlineMedium, color: Colors.textPrimary, textAlign: 'center' },
  permissionDesc: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center' },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing[8],
    paddingVertical: Spacing[3],
    borderRadius: BorderRadius.full,
    marginTop: Spacing[2],
  },
  permissionButtonText: { ...Typography.labelLarge, color: Colors.textPrimary },

  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[3],
  },
  topRight: { flexDirection: 'row', gap: Spacing[2] },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 50,
    paddingHorizontal: Spacing[8],
  },
  sideBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.textPrimary,
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.textPrimary,
  },
});
