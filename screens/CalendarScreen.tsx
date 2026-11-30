import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, Chip, EmptyState } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

type ViewMode = 'day' | 'week' | 'month';

export const CalendarScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const { reminders, tasks } = useStore();
  const [mode, setMode] = useState<ViewMode>('month');
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());

  const events = useMemo(() => {
    const e: { time: number; title: string; type: 'reminder' | 'task' }[] = [];
    reminders.filter((r) => !r.completed).forEach((r) => e.push({ time: r.time, title: r.text, type: 'reminder' }));
    tasks.filter((t) => t.due && t.status !== 'completed').forEach((t) => e.push({ time: t.due!, title: t.title, type: 'task' }));
    return e;
  }, [reminders, tasks]);

  const sameDay = (a: number, b: Date) => new Date(a).toDateString() === b.toDateString();
  const dayEvents = (d: Date) => events.filter((e) => sameDay(e.time, d)).sort((a, b) => a.time - b.time);

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const startWeekday = monthStart.getDay();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));

  const weekStart = new Date(selected);
  weekStart.setDate(selected.getDate() - selected.getDay());
  const weekDays = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(weekStart.getDate() + i); return d; });

  const shift = (dir: number) => {
    const d = new Date(cursor);
    if (mode === 'month') d.setMonth(d.getMonth() + dir);
    else if (mode === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    setCursor(d);
    setSelected(d);
  };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Calendar</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 8 }}>
          {(['day', 'week', 'month'] as ViewMode[]).map((m) => (
            <Chip key={m} label={m} active={mode === m} onPress={() => setMode(m)} />
          ))}
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Pressable onPress={() => shift(-1)} hitSlop={8}><Ionicons name="chevron-back-circle" size={30} color={c.primary} /></Pressable>
            <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>
              {mode === 'month' ? cursor.toLocaleDateString([], { month: 'long', year: 'numeric' }) : selected.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>
            <Pressable onPress={() => shift(1)} hitSlop={8}><Ionicons name="chevron-forward-circle" size={30} color={c.primary} /></Pressable>
          </View>

          {mode === 'month' && (
            <GlassCard>
              <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <Text key={i} style={{ flex: 1, textAlign: 'center', color: c.textMute, fontWeight: '700', fontSize: 12 }}>{d}</Text>
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {cells.map((d, i) => {
                  const isToday = d && sameDay(d.getTime(), new Date());
                  const isSel = d && sameDay(d.getTime(), selected);
                  const has = d && dayEvents(d).length > 0;
                  return (
                    <Pressable key={i} disabled={!d} onPress={() => d && setSelected(d)} style={{ width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}>
                      {d && (
                        <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: isSel ? c.primary : isToday ? c.primarySoft : 'transparent' }}>
                          <Text style={{ color: isSel ? '#fff' : isToday ? c.primary : c.text, fontWeight: isToday || isSel ? '800' : '500' }}>{d.getDate()}</Text>
                          {has && <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: isSel ? '#fff' : c.cyan, position: 'absolute', bottom: 3 }} />}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>
          )}

          {mode === 'week' && (
            <View style={{ gap: 8 }}>
              {weekDays.map((d) => (
                <GlassCard key={d.toISOString()} onPress={() => setSelected(d)} style={{ borderColor: sameDay(d.getTime(), selected) ? c.primary : c.glassBorder } as any}>
                  <Text style={{ color: c.text, fontWeight: '800' }}>{d.toLocaleDateString([], { weekday: 'long', day: 'numeric' })}</Text>
                  {dayEvents(d).length === 0 ? (
                    <Text style={{ color: c.textMute, fontSize: 12, marginTop: 4 }}>No events</Text>
                  ) : (
                    dayEvents(d).map((e, i) => (
                      <Text key={i} style={{ color: c.textDim, fontSize: 13, marginTop: 4 }}>• {new Date(e.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} {e.title}</Text>
                    ))
                  )}
                </GlassCard>
              ))}
            </View>
          )}

          {/* Selected day events */}
          <View style={{ marginTop: 18 }}>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '800', marginBottom: 10 }}>
              {mode === 'day' ? 'Events' : `Events on ${selected.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}`}
            </Text>
            {dayEvents(selected).length === 0 ? (
              <EmptyState icon="calendar-outline" title="Nothing scheduled" subtitle="This day is free." />
            ) : (
              <View style={{ gap: 10 }}>
                {dayEvents(selected).map((e, i) => (
                  <GlassCard key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 } as any}>
                    <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: (e.type === 'reminder' ? c.cyan : c.mint) + '22', alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name={e.type === 'reminder' ? 'alarm' : 'checkbox'} size={20} color={e.type === 'reminder' ? c.cyan : c.mint} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontWeight: '700' }}>{e.title}</Text>
                      <Text style={{ color: c.textMute, fontSize: 12, marginTop: 2 }}>{new Date(e.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · {e.type}</Text>
                    </View>
                  </GlassCard>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Backdrop>
  );
};
