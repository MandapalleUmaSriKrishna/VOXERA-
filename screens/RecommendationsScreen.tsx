import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, EmptyState } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { formatWhen } from '../lib/nlp';

export const RecommendationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const { tasks, reminders } = useStore();

  const recs = useMemo(() => {
    const r: { icon: any; color: string; title: string; desc: string; cta?: string; go?: () => void }[] = [];
    const overdue = tasks.filter((t) => t.status !== 'completed' && t.due && t.due < Date.now());
    if (overdue.length) r.push({ icon: 'alert-circle', color: c.danger, title: `${overdue.length} overdue task${overdue.length > 1 ? 's' : ''}`, desc: `Including “${overdue[0].title}”. Consider rescheduling or completing them.`, cta: 'Review tasks', go: () => navigation.navigate('Main', { tab: 'tasks' }) });
    const highPrio = tasks.filter((t) => t.status !== 'completed' && t.priority === 'high');
    if (highPrio.length) r.push({ icon: 'flame', color: c.amber, title: 'Focus on high-priority work', desc: `You have ${highPrio.length} high-priority task${highPrio.length > 1 ? 's' : ''}. Tackle “${highPrio[0].title}” first.` });
    const todayR = reminders.filter((rm) => !rm.completed && new Date(rm.time).toDateString() === new Date().toDateString());
    if (todayR.length) r.push({ icon: 'today', color: c.cyan, title: 'Prepare for today', desc: `${todayR.length} reminder${todayR.length > 1 ? 's' : ''} today — next: “${todayR[0].text}” at ${formatWhen(todayR[0].time)}.` });
    const pending = tasks.filter((t) => t.status !== 'completed');
    if (pending.length >= 3) r.push({ icon: 'calendar', color: c.violet, title: 'Plan your day', desc: 'You have several open tasks. Ask VOXERA to “plan my day” for a suggested schedule.', cta: 'Open assistant', go: () => navigation.navigate('Main', { tab: 'assistant' }) });
    if (tasks.length === 0 && reminders.length === 0) r.push({ icon: 'rocket', color: c.primary, title: 'Get started', desc: 'Create your first reminder or task by talking to VOXERA. Try “Remind me to drink water every day at 10am”.', cta: 'Talk to VOXERA', go: () => navigation.navigate('Main', { tab: 'assistant' }) });
    r.push({ icon: 'water', color: c.cyan, title: 'Wellness nudge', desc: 'Stay hydrated and take a short break every hour. Want me to set a recurring reminder?' });
    return r;
  }, [tasks, reminders]);

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Recommendations</Text>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Ionicons name="bulb" size={16} color={c.amber} />
            <Text style={{ color: c.textMute, fontSize: 13 }}>Smart suggestions based on your approved data</Text>
          </View>
          {recs.map((rec, i) => (
            <GlassCard key={i}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: rec.color + '22', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={rec.icon} size={22} color={rec.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '800', fontSize: 15 }}>{rec.title}</Text>
                  <Text style={{ color: c.textDim, fontSize: 13, marginTop: 3, lineHeight: 19 }}>{rec.desc}</Text>
                  {rec.cta && (
                    <Pressable onPress={rec.go} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}>
                      <Text style={{ color: c.primary, fontWeight: '700', fontSize: 13 }}>{rec.cta}</Text>
                      <Ionicons name="arrow-forward" size={14} color={c.primary} />
                    </Pressable>
                  )}
                </View>
              </View>
            </GlassCard>
          ))}
        </View>
      </SafeAreaView>
    </Backdrop>
  );
};
