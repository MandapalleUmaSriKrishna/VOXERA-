import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { GlassCard, SectionTitle } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

const items: { icon: keyof typeof Ionicons.glyphMap; label: string; screen: string; color: (c: any) => string }[] = [
  { icon: 'calendar', label: 'Calendar', screen: 'Calendar', color: (c) => c.amber },
  { icon: 'sparkles', label: 'Memory', screen: 'Memory', color: (c) => c.pink },
  { icon: 'chatbubbles', label: 'Conversation history', screen: 'History', color: (c) => c.primary },
  { icon: 'bulb', label: 'Recommendations', screen: 'Recommendations', color: (c) => c.cyan },
  { icon: 'notifications', label: 'Notification center', screen: 'Notifications', color: (c) => c.violet },
  { icon: 'person-circle', label: 'Profile & settings', screen: 'Settings', color: (c) => c.mint },
  { icon: 'shield-checkmark', label: 'Privacy & security', screen: 'Privacy', color: (c) => c.success },
  { icon: 'help-circle', label: 'Help & support', screen: 'Help', color: (c) => c.amber },
];

export const MoreScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c, pref, setPref } = useTheme();
  const { user, notifications } = useStore();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Screen padBottom={120}>
      <SectionTitle title="More" icon="grid" />

      <GlassCard onPress={() => navigation.navigate('Settings')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 } as any}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>{(user?.name || 'U').charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{user?.name}</Text>
          <Text style={{ color: c.textMute, fontSize: 13 }}>{user?.email}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.textMute} />
      </GlassCard>

      {/* Theme quick toggle */}
      <GlassCard style={{ marginBottom: 16 } as any}>
        <Text style={{ color: c.textDim, fontWeight: '700', marginBottom: 10 }}>Appearance</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['light', 'dark', 'system'] as const).map((m) => (
            <Pressable key={m} onPress={() => setPref(m)} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: pref === m ? c.primary : c.surfaceAlt, borderWidth: 1, borderColor: pref === m ? c.primary : c.glassBorder }}>
              <Ionicons name={m === 'light' ? 'sunny' : m === 'dark' ? 'moon' : 'phone-portrait'} size={18} color={pref === m ? '#fff' : c.textDim} />
              <Text style={{ color: pref === m ? '#fff' : c.textDim, fontSize: 12, fontWeight: '600', marginTop: 4, textTransform: 'capitalize' }}>{m}</Text>
            </Pressable>
          ))}
        </View>
      </GlassCard>

      <View style={{ gap: 10 }}>
        {items.map((it) => (
          <GlassCard key={it.label} onPress={() => navigation.navigate(it.screen)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 } as any}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: it.color(c) + '22', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={it.icon} size={20} color={it.color(c)} />
            </View>
            <Text style={{ color: c.text, fontWeight: '700', fontSize: 15, flex: 1 }}>{it.label}</Text>
            {it.screen === 'Notifications' && unread > 0 && (
              <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }}>
                <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{unread}</Text>
              </View>
            )}
            <Ionicons name="chevron-forward" size={18} color={c.textMute} />
          </GlassCard>
        ))}
      </View>

      <Text style={{ color: c.textMute, fontSize: 12, textAlign: 'center', marginTop: 24 }}>VOXERA AI · v1.0{'\n'}Speak Naturally. Think Intelligently. Live Easily.</Text>
    </Screen>
  );
};
