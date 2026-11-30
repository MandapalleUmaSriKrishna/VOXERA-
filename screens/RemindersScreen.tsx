import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, FlatList, Modal, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, EmptyState, PrimaryButton, Chip } from '../components/ui';
import { DateTimeField } from '../components/DateTimeField';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { formatWhen } from '../lib/nlp';
import { Reminder } from '../lib/types';

export const RemindersScreen: React.FC = () => {
  const { c } = useTheme();
  const { reminders, addReminder, updateReminder, deleteReminder, pushNotification } = useStore();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [text, setText] = useState('');
  const [time, setTime] = useState<number | null>(null);
  const [recurring, setRecurring] = useState<Reminder['recurring']>('none');
  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming');

  const openNew = () => { setEditing(null); setText(''); setTime(null); setRecurring('none'); setModal(true); };
  const openEdit = (r: Reminder) => { setEditing(r); setText(r.text); setTime(r.time); setRecurring(r.recurring); setModal(true); };

  const save = () => {
    if (!text.trim() || !time) return;
    if (editing) updateReminder(editing.id, { text: text.trim(), time, recurring });
    else {
      addReminder({ text: text.trim(), time, recurring });
      pushNotification({ type: 'reminder', title: 'Reminder scheduled', body: `${text.trim()} — ${formatWhen(time)}` });
    }
    setModal(false);
  };

  const snooze = (r: Reminder) => updateReminder(r.id, { time: Date.now() + 10 * 60000, completed: false, delivered: false });

  const sorted = useMemo(() => {
    const arr = [...reminders].sort((a, b) => a.time - b.time);
    return tab === 'upcoming' ? arr.filter((r) => !r.completed) : arr.filter((r) => r.completed);
  }, [reminders, tab]);

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ paddingHorizontal: 18, paddingTop: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: c.text, fontSize: 24, fontWeight: '900' }}>Reminders</Text>
            <Pressable onPress={openNew} style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={24} color="#fff" />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Chip label="Upcoming" active={tab === 'upcoming'} onPress={() => setTab('upcoming')} />
            <Chip label="Completed" active={tab === 'completed'} onPress={() => setTab('completed')} color={c.success} />
          </View>
        </View>

        {sorted.length === 0 ? (
          <EmptyState icon="alarm-outline" title={tab === 'upcoming' ? 'No upcoming reminders' : 'No completed reminders'} subtitle="Tap + or say ‘remind me to…’ in the voice assistant." />
        ) : (
          <FlatList
            data={sorted}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 18, paddingBottom: 120 }}
            renderItem={({ item }) => {
              const overdue = !item.completed && item.time < Date.now();
              return (
                <GlassCard style={{ marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'flex-start' } as any}>
                  <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: (item.completed ? c.success : overdue ? c.danger : c.cyan) + '22', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={item.completed ? 'checkmark-done' : overdue ? 'alert' : 'alarm'} size={22} color={item.completed ? c.success : overdue ? c.danger : c.cyan} />
                  </View>
                  <Pressable style={{ flex: 1 }} onPress={() => openEdit(item)}>
                    <Text style={{ color: c.text, fontWeight: '700', fontSize: 15, textDecorationLine: item.completed ? 'line-through' : 'none' }}>{item.text}</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Ionicons name="time-outline" size={13} color={overdue ? c.danger : c.textMute} />
                      <Text style={{ color: overdue ? c.danger : c.textMute, fontSize: 12, fontWeight: '600' }}>{formatWhen(item.time)}</Text>
                      {item.recurring !== 'none' && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                          <Ionicons name="repeat" size={13} color={c.violet} />
                          <Text style={{ color: c.violet, fontSize: 11, fontWeight: '600' }}>{item.recurring}</Text>
                        </View>
                      )}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Ionicons name={item.delivered ? 'checkmark-circle' : 'ellipse-outline'} size={12} color={item.delivered ? c.success : c.textMute} />
                        <Text style={{ color: c.textMute, fontSize: 10 }}>{item.delivered ? 'delivered' : 'scheduled'}</Text>
                      </View>
                    </View>
                  </Pressable>
                  <View style={{ gap: 10, alignItems: 'center' }}>
                    {!item.completed && (
                      <Pressable onPress={() => updateReminder(item.id, { completed: true })} hitSlop={6}>
                        <Ionicons name="checkmark-circle-outline" size={22} color={c.success} />
                      </Pressable>
                    )}
                    {!item.completed && (
                      <Pressable onPress={() => snooze(item)} hitSlop={6}>
                        <Ionicons name="alarm-outline" size={20} color={c.amber} />
                      </Pressable>
                    )}
                    <Pressable onPress={() => deleteReminder(item.id)} hitSlop={6}>
                      <Ionicons name="trash-outline" size={19} color={c.danger} />
                    </Pressable>
                  </View>
                </GlassCard>
              );
            }}
          />
        )}

        <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
          <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, maxHeight: '90%' }}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ alignItems: 'center', marginBottom: 12 }}>
                  <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: c.glassBorder }} />
                </View>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', marginBottom: 16 }}>{editing ? 'Edit reminder' : 'New reminder'}</Text>
                <TextInput value={text} onChangeText={setText} placeholder="Remind me to…" placeholderTextColor={c.textMute} style={{ color: c.text, backgroundColor: c.inputBg, borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: c.glassBorder }} />
                <View style={{ marginTop: 16 }}>
                  <DateTimeField value={time} onChange={setTime} />
                </View>
                <Text style={{ color: c.textDim, fontWeight: '700', marginTop: 16, marginBottom: 8 }}>Repeat</Text>
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {(['none', 'daily', 'weekly', 'monthly'] as Reminder['recurring'][]).map((r) => (
                    <Chip key={r} label={r} active={recurring === r} onPress={() => setRecurring(r)} color={c.violet} />
                  ))}
                </View>
                {!time && <Text style={{ color: c.amber, fontSize: 12, marginTop: 12 }}>Please set a date & time to save this reminder.</Text>}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
                  <PrimaryButton label="Cancel" variant="ghost" onPress={() => setModal(false)} style={{ flex: 1 }} />
                  <PrimaryButton label={editing ? 'Save' : 'Schedule'} icon="alarm" onPress={save} disabled={!time || !text.trim()} style={{ flex: 1 }} />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Backdrop>
  );
};
