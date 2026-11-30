import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { VoiceOrb } from '../components/VoiceOrb';
import { GlassCard, SectionTitle } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { formatWhen } from '../lib/nlp';

const quickActions: { icon: keyof typeof Ionicons.glyphMap; label: string; tab?: string; action?: string; color: (c: any) => string }[] = [
  { icon: 'chatbubbles', label: 'Ask VOXERA', action: 'assistant', color: (c) => c.primary },
  { icon: 'alarm', label: 'Create reminder', action: 'reminders', color: (c) => c.cyan },
  { icon: 'add-circle', label: 'Add task', action: 'tasks', color: (c) => c.mint },
  { icon: 'calendar', label: 'View calendar', action: 'Calendar', color: (c) => c.amber },
  { icon: 'sparkles', label: 'Remember something', action: 'Memory', color: (c) => c.pink },
  { icon: 'today', label: 'Daily planning', action: 'plan', color: (c) => c.violet },
];

export const DashboardScreen: React.FC<{ onTab: (t: any) => void; navigation: any }> = ({ onTab, navigation }) => {
  const { c } = useTheme();
  const { user, tasks, reminders, conversations, notifications } = useStore();
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setNow(new Date());
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  const hour = now.getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (user?.name || '').split(' ')[0] || 'friend';

  const todayTasks = tasks.filter((t) => t.status !== 'completed');
  const upcoming = reminders
    .filter((r) => !r.completed && r.time >= Date.now())
    .sort((a, b) => a.time - b.time)
    .slice(0, 3);
  const completedToday = tasks.filter((t) => t.status === 'completed').length;
  const unread = notifications.filter((n) => !n.read).length;

  const handleAction = (a?: string) => {
    if (!a) return;
    if (['assistant', 'reminders', 'tasks'].includes(a)) onTab(a);
    else if (a === 'plan') onTab('assistant');
    else navigation.navigate(a);
  };

  return (
    <Screen padBottom={120} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <View>
          <Text style={{ color: c.textMute, fontSize: 13, fontWeight: '600' }}>
            {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={{ color: c.text, fontSize: 26, fontWeight: '900', marginTop: 2 }}>
            {greet}, {firstName} 👋
          </Text>
        </View>
        <Pressable onPress={() => navigation.navigate('Notifications')}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.glassBorder }}>
            <Ionicons name="notifications" size={20} color={c.text} />
            {unread > 0 && (
              <View style={{ position: 'absolute', top: 6, right: 6, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
                <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{unread}</Text>
              </View>
            )}
          </View>
        </Pressable>
      </View>

      {/* Hero orb */}
      <GlassCard style={{ alignItems: 'center', paddingVertical: 24 } as any}>
        <VoiceOrb state="idle" size={130} showLabel={false} />
        <Text style={{ color: c.text, fontSize: 17, fontWeight: '800', marginTop: 16, textAlign: 'center' }}>
          How can I help you today?
        </Text>
        <Text style={{ color: c.textMute, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
          Tap below and speak in Telugu, English, or both.
        </Text>
        <Pressable
          onPress={() => onTab('assistant')}
          style={({ pressed }) => ({
            marginTop: 18,
            backgroundColor: c.primary,
            paddingVertical: 14,
            paddingHorizontal: 30,
            borderRadius: 999,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            opacity: pressed ? 0.9 : 1,
            shadowColor: c.primary,
            shadowOpacity: 0.5,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
          })}
        >
          <Ionicons name="mic" size={20} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Start conversation</Text>
        </Pressable>
      </GlassCard>

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
        <StatCard icon="checkbox" label="Tasks left" value={todayTasks.length} color={c.mint} />
        <StatCard icon="alarm" label="Reminders" value={upcoming.length} color={c.cyan} />
        <StatCard icon="trophy" label="Done" value={completedToday} color={c.amber} />
      </View>

      {/* Quick actions */}
      <View style={{ marginTop: 22 }}>
        <SectionTitle title="Quick actions" icon="flash" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {quickActions.map((q) => (
            <Pressable
              key={q.label}
              onPress={() => handleAction(q.action)}
              style={({ pressed }) => ({ width: '47%', opacity: pressed ? 0.85 : 1 })}
            >
              <GlassCard style={{ gap: 10 } as any}>
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: q.color(c) + '22', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={q.icon} size={22} color={q.color(c)} />
                </View>
                <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{q.label}</Text>
              </GlassCard>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Today's tasks */}
      <View style={{ marginTop: 22 }}>
        <SectionTitle
          title="Today's tasks"
          icon="list"
          right={
            <Pressable onPress={() => onTab('tasks')}>
              <Text style={{ color: c.primary, fontWeight: '700', fontSize: 13 }}>See all</Text>
            </Pressable>
          }
        />
        {todayTasks.length === 0 ? (
          <GlassCard>
            <Text style={{ color: c.textMute, textAlign: 'center' }}>No pending tasks. Enjoy your day! 🎉</Text>
          </GlassCard>
        ) : (
          <View style={{ gap: 10 }}>
            {todayTasks.slice(0, 3).map((t) => (
              <GlassCard key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 } as any}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.priority === 'high' ? c.danger : t.priority === 'medium' ? c.amber : c.mint }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '700' }} numberOfLines={1}>{t.title}</Text>
                  {t.due && <Text style={{ color: c.textMute, fontSize: 12, marginTop: 2 }}>{formatWhen(t.due)}</Text>}
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.textMute} />
              </GlassCard>
            ))}
          </View>
        )}
      </View>

      {/* Upcoming reminders */}
      <View style={{ marginTop: 22 }}>
        <SectionTitle
          title="Upcoming reminders"
          icon="notifications"
          right={
            <Pressable onPress={() => onTab('reminders')}>
              <Text style={{ color: c.primary, fontWeight: '700', fontSize: 13 }}>See all</Text>
            </Pressable>
          }
        />
        {upcoming.length === 0 ? (
          <GlassCard>
            <Text style={{ color: c.textMute, textAlign: 'center' }}>No upcoming reminders.</Text>
          </GlassCard>
        ) : (
          <View style={{ gap: 10 }}>
            {upcoming.map((r) => (
              <GlassCard key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 } as any}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.cyanSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="alarm" size={20} color={c.cyan} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '700' }} numberOfLines={1}>{r.text}</Text>
                  <Text style={{ color: c.textMute, fontSize: 12, marginTop: 2 }}>{formatWhen(r.time)}</Text>
                </View>
              </GlassCard>
            ))}
          </View>
        )}
      </View>

      {/* Recent conversations */}
      {conversations.length > 0 && (
        <View style={{ marginTop: 22 }}>
          <SectionTitle
            title="Recent conversations"
            icon="chatbubbles"
            right={
              <Pressable onPress={() => navigation.navigate('History')}>
                <Text style={{ color: c.primary, fontWeight: '700', fontSize: 13 }}>History</Text>
              </Pressable>
            }
          />
          <View style={{ gap: 10 }}>
            {conversations.slice(0, 3).map((cv) => (
              <GlassCard key={cv.id} onPress={() => navigation.navigate('Chat', { id: cv.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 } as any}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="chatbubble-ellipses" size={20} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: '700' }} numberOfLines={1}>{cv.title}</Text>
                  <Text style={{ color: c.textMute, fontSize: 12, marginTop: 2 }}>{cv.messages.length} messages</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.textMute} />
              </GlassCard>
            ))}
          </View>
        </View>
      )}
    </Screen>
  );
};

const StatCard: React.FC<{ icon: keyof typeof Ionicons.glyphMap; label: string; value: number; color: string }> = ({ icon, label, value, color }) => {
  const { c } = useTheme();
  return (
    <GlassCard style={{ flex: 1, alignItems: 'center', paddingVertical: 16, gap: 6 } as any}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: c.textMute, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </GlassCard>
  );
};
