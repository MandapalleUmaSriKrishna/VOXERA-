import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { VoiceOrb } from '../components/VoiceOrb';
import { PrimaryButton, GlassCard } from '../components/ui';
import { useTheme } from '../lib/theme';

const features: { icon: keyof typeof Ionicons.glyphMap; title: string; desc: string }[] = [
  { icon: 'mic', title: 'Voice-first', desc: 'Speak naturally in Telugu, English, or a mix of both.' },
  { icon: 'alarm', title: 'Smart reminders', desc: 'Understands “repu morning 9 ki” and confirms before saving.' },
  { icon: 'sparkles', title: 'Long-term memory', desc: 'Remembers only what you approve — fully in your control.' },
  { icon: 'shield-checkmark', title: 'Private & safe', desc: 'Your data stays on your device. Actions confirmed first.' },
];

export const LandingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="pulse" size={22} color="#fff" />
            </View>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '900', letterSpacing: 1 }}>VOXERA</Text>
          </View>

          <View style={{ alignItems: 'center', marginVertical: 24 }}>
            <VoiceOrb state="idle" size={160} showLabel={false} />
          </View>

          <Text style={{ color: c.text, fontSize: 34, fontWeight: '900', textAlign: 'center', lineHeight: 40 }}>
            Your voice-first{'\n'}AI companion
          </Text>
          <Text style={{ color: c.textDim, fontSize: 16, textAlign: 'center', marginTop: 12, lineHeight: 23 }}>
            Speak Naturally. Think Intelligently. Live Easily.
          </Text>

          <View style={{ gap: 12, marginTop: 28 }}>
            {features.map((f) => (
              <GlassCard key={f.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 } as any}>
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={f.icon} size={22} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{f.title}</Text>
                  <Text style={{ color: c.textMute, fontSize: 13, marginTop: 2 }}>{f.desc}</Text>
                </View>
              </GlassCard>
            ))}
          </View>

          <View style={{ gap: 12, marginTop: 28 }}>
            <PrimaryButton label="Get started — it's free" icon="rocket" onPress={() => navigation.navigate('Auth', { mode: 'register' })} />
            <PrimaryButton label="I already have an account" variant="ghost" onPress={() => navigation.navigate('Auth', { mode: 'login' })} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Backdrop>
  );
};
