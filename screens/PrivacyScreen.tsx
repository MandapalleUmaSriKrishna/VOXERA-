import React from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, PrimaryButton } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

const points: { icon: keyof typeof Ionicons.glyphMap; title: string; desc: string }[] = [
  { icon: 'phone-portrait', title: 'On-device storage', desc: 'Your tasks, reminders, memories and conversations are stored locally on your device, scoped to your account.' },
  { icon: 'hand-left', title: 'Consent-first memory', desc: 'Long-term memories are only saved when you explicitly approve them, and can be disabled or deleted anytime.' },
  { icon: 'shield-checkmark', title: 'Confirm before acting', desc: 'VOXERA always shows the exact action and asks for confirmation before creating reminders, tasks or saving memories.' },
  { icon: 'mic-off', title: 'No background recording', desc: 'The microphone only listens while you are actively holding a voice session. Nothing is recorded in the background.' },
  { icon: 'lock-closed', title: 'Your session', desc: 'Access is protected by your account credentials. Sensitive external actions and payments are never performed automatically.' },
];

export const PrivacyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const store = useStore();

  const wipe = () => {
    Alert.alert('Erase all data', 'This permanently deletes all your tasks, reminders, memories, conversations and notifications. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Erase everything',
        style: 'destructive',
        onPress: () => {
          store.tasks.forEach((t) => store.deleteTask(t.id));
          store.reminders.forEach((r) => store.deleteReminder(r.id));
          store.memories.forEach((m) => store.deleteMemory(m.id));
          store.conversations.forEach((cv) => store.deleteConversation(cv.id));
          store.clearNotifications();
          Alert.alert('Done', 'All your data has been erased.');
        },
      },
    ]);
  };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Privacy & Security</Text>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          {points.map((p) => (
            <GlassCard key={p.title} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' } as any}>
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={p.icon} size={20} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{p.title}</Text>
                <Text style={{ color: c.textDim, fontSize: 13, marginTop: 3, lineHeight: 19 }}>{p.desc}</Text>
              </View>
            </GlassCard>
          ))}
          <View style={{ marginTop: 8 }}>
            <PrimaryButton label="Erase all my data" icon="trash" variant="danger" onPress={wipe} />
          </View>
        </View>
      </SafeAreaView>
    </Backdrop>
  );
};
