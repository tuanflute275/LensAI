import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { Spacing } from '../../src/theme/spacing';
import { FontSize } from '../../src/theme/typography';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  name,
  focused,
  color,
}: {
  name: IconName;
  focused: boolean;
  color: string;
}) {
  return (
    <View style={[styles.iconContainer, focused && styles.iconActive]}>
      <Ionicons name={name} size={22} color={focused ? Colors.primary : Colors.textMuted} />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () =>
          Platform.OS === 'ios' ? (
            <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.bgCard }]} />
          ),
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="camera"
        options={{
          title: 'AI Camera',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'camera' : 'camera-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pose"
        options={{
          title: 'Tư thế',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'body' : 'body-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="edit"
        options={{
          title: 'Chỉnh sửa',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'color-wand' : 'color-wand-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tôi',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: 0.5,
    paddingBottom: 0,
    height: 85,
    backgroundColor: 'transparent',
    elevation: 0,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    fontWeight: '500',
    marginBottom: Spacing[1],
  },
  iconContainer: {
    width: 40,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginTop: Spacing[1],
  },
  iconActive: {
    backgroundColor: 'rgba(123,108,246,0.15)',
  },
});
