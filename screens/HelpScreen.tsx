import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard } from '../components/ui';
import { useTheme } from '../lib/theme';

const faqs: { q: string; a: string }[] = [
  { q: 'How do I create a reminder by voice?', a: 'Open the Voxera tab, tap the mic, and say something like “Remind me to call mom tomorrow at 6pm” or “Repu morning 9 ki assignment complete cheyyali ani remind cheyyi”. VOXERA will confirm the time before saving.' },
  { q: 'Which languages are supported?', a: 'English, Telugu, and mixed Telugu-English (Tenglish). You can switch the language from the selector on the Voxera screen or in Settings.' },
  { q: 'What if VOXERA mishears me?', a: 'The recognized text appears in the input box before sending — just edit it and tap send. You can also retype any request.' },
  { q: 'How does memory work?', a: 'Say “Remember that…” and VOXERA will ask for your consent before saving. Manage, disable or delete memories anytime in the Memory section.' },
  { q: 'Does VOXERA record me in the background?', a: 'No. The mic only listens during an active voice session that you start. See Privacy & Security for details.' },
  { q: 'Why is voice input unavailable on my device?', a: 'Live speech recognition uses your browser’s speech engine (best on Chrome/Edge desktop or Android). If it’s unavailable, you can always type your requests.' },
];

export const HelpScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Help & Support</Text>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          <GlassCard style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.primarySoft } as any}>
            <Ionicons name="pulse" size={24} color={c.primary} />
            <Text style={{ color: c.textDim, fontSize: 13, flex: 1 }}>Need a quick win? Try: “Plan my day”, “Add task finish report high priority”, or “What are my pending tasks?”</Text>
          </GlassCard>

          {faqs.map((f, i) => (
            <GlassCard key={i} onPress={() => setOpen(open === i ? null : i)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="help-circle" size={20} color={c.primary} />
                <Text style={{ color: c.text, fontWeight: '700', fontSize: 14, flex: 1 }}>{f.q}</Text>
                <Ionicons name={open === i ? 'chevron-up' : 'chevron-down'} size={18} color={c.textMute} />
              </View>
              {open === i && <Text style={{ color: c.textDim, fontSize: 13, marginTop: 10, lineHeight: 20 }}>{f.a}</Text>}
            </GlassCard>
          ))}
        </View>
      </SafeAreaView>
    </Backdrop>
  );
};
