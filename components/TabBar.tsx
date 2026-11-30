import React from 'react';
import { View, Pressable, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';

export type TabKey = 'home' | 'assistant' | 'tasks' | 'reminders' | 'more';

const tabs: { key: TabKey; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'tasks', icon: 'checkbox', label: 'Tasks' },
  { key: 'assistant', icon: 'mic', label: 'Voxera' },
  { key: 'reminders', icon: 'alarm', label: 'Reminders' },
  { key: 'more', icon: 'grid', label: 'More' },
];

export const TabBar: React.FC<{ active: TabKey; onChange: (k: TabKey) => void }> = ({ active, onChange }) => {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingTop: 8,
        paddingHorizontal: 10,
        backgroundColor: c.tabBar,
        borderTopWidth: 1,
        borderTopColor: c.glassBorder,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
      }}
    >
      {tabs.map((t) => {
        const isCenter = t.key === 'assistant';
        const activeTab = active === t.key;
        if (isCenter) {
          return (
            <Pressable key={t.key} onPress={() => onChange(t.key)} style={{ alignItems: 'center', marginTop: -28 }}>
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: c.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: c.primary,
                  shadowOpacity: 0.5,
                  shadowRadius: 14,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 8,
                  borderWidth: 4,
                  borderColor: c.bg,
                }}
              >
                <Ionicons name="mic" size={26} color="#fff" />
              </View>
              <Text style={{ color: activeTab ? c.primary : c.textMute, fontSize: 10, fontWeight: '700', marginTop: 4 }}>Voxera</Text>
            </Pressable>
          );
        }
        return (
          <Pressable key={t.key} onPress={() => onChange(t.key)} style={{ alignItems: 'center', flex: 1, paddingVertical: 4 }}>
            <Ionicons name={activeTab ? t.icon : (`${t.icon}-outline` as any)} size={22} color={activeTab ? c.primary : c.textMute} />
            <Text style={{ color: activeTab ? c.primary : c.textMute, fontSize: 10, fontWeight: '600', marginTop: 3 }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};
