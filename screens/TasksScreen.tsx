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
import { Priority, Task, TaskStatus } from '../lib/types';

const statusMeta: Record<TaskStatus, { label: string; color: (c: any) => string }> = {
  pending: { label: 'Pending', color: (c) => c.textMute },
  in_progress: { label: 'In progress', color: (c) => c.cyan },
  completed: { label: 'Completed', color: (c) => c.success },
  overdue: { label: 'Overdue', color: (c) => c.danger },
};

export const TasksScreen: React.FC = () => {
  const { c } = useTheme();
  const { tasks, addTask, updateTask, deleteTask, addReminder, pushNotification } = useStore();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [due, setDue] = useState<number | null>(null);
  const [priority, setPriority] = useState<Priority>('medium');
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [sort, setSort] = useState<'created' | 'due' | 'priority'>('created');
  const [q, setQ] = useState('');

  const openNew = () => { setEditing(null); setTitle(''); setDesc(''); setDue(null); setPriority('medium'); setModal(true); };
  const openEdit = (t: Task) => { setEditing(t); setTitle(t.title); setDesc(t.description); setDue(t.due); setPriority(t.priority); setModal(true); };

  const save = () => {
    if (!title.trim()) return;
    if (editing) {
      updateTask(editing.id, { title: title.trim(), description: desc, due, priority });
    } else {
      const t = addTask({ title: title.trim(), description: desc, due, priority });
      if (due) {
        const r = addReminder({ text: `Task due: ${title.trim()}`, time: due, recurring: 'none' });
        updateTask(t.id, { linkedReminderId: r.id });
      }
      pushNotification({ type: 'task', title: 'Task added', body: title.trim() });
    }
    setModal(false);
  };

  const prioRank = { high: 0, medium: 1, low: 2 };
  const list = useMemo(() => {
    let arr = tasks.map((t) => {
      if (t.status !== 'completed' && t.due && t.due < Date.now()) return { ...t, status: 'overdue' as TaskStatus };
      return t;
    });
    if (filter !== 'all') arr = arr.filter((t) => t.status === filter);
    if (q) arr = arr.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));
    arr.sort((a, b) => {
      if (sort === 'due') return (a.due || Infinity) - (b.due || Infinity);
      if (sort === 'priority') return prioRank[a.priority] - prioRank[b.priority];
      return b.createdAt - a.createdAt;
    });
    return arr;
  }, [tasks, filter, sort, q]);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'completed').length;
  const progress = total ? done / total : 0;

  const cycleStatus = (t: Task) => {
    const next: Record<TaskStatus, TaskStatus> = { pending: 'in_progress', in_progress: 'completed', completed: 'pending', overdue: 'completed' };
    updateTask(t.id, { status: next[t.status] });
  };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ paddingHorizontal: 18, paddingTop: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: c.text, fontSize: 24, fontWeight: '900' }}>Tasks</Text>
            <Pressable onPress={openNew} style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={24} color="#fff" />
            </Pressable>
          </View>

          <GlassCard style={{ marginTop: 14 } as any}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: c.textDim, fontWeight: '700' }}>Progress</Text>
              <Text style={{ color: c.text, fontWeight: '800' }}>{done}/{total} done</Text>
            </View>
            <View style={{ height: 10, backgroundColor: c.surfaceAlt, borderRadius: 999, overflow: 'hidden' }}>
              <View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: c.success, borderRadius: 999 }} />
            </View>
          </GlassCard>

          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.inputBg, borderRadius: 12, paddingHorizontal: 12, marginTop: 12, borderWidth: 1, borderColor: c.glassBorder }}>
            <Ionicons name="search" size={16} color={c.textMute} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search tasks…" placeholderTextColor={c.textMute} style={{ flex: 1, color: c.text, paddingVertical: 10, marginLeft: 8 }} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 8 }}>
            {(['all', 'pending', 'in_progress', 'completed', 'overdue'] as const).map((f) => (
              <Chip key={f} label={f === 'all' ? 'All' : statusMeta[f].label} active={filter === f} onPress={() => setFilter(f)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }} contentContainerStyle={{ gap: 8 }}>
            <Text style={{ color: c.textMute, fontSize: 12, alignSelf: 'center' }}>Sort:</Text>
            {(['created', 'due', 'priority'] as const).map((sfield) => (
              <Chip key={sfield} label={sfield} active={sort === sfield} onPress={() => setSort(sfield)} color={c.cyan} />
            ))}
          </ScrollView>
        </View>

        {list.length === 0 ? (
          <EmptyState icon="checkbox-outline" title="No tasks here" subtitle="Tap + to add a task, or ask VOXERA to create one for you." />
        ) : (
          <FlatList
            data={list}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 18, paddingBottom: 120 }}
            renderItem={({ item }) => (
              <GlassCard style={{ marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'flex-start' } as any}>
                <Pressable onPress={() => cycleStatus(item)} hitSlop={6} style={{ marginTop: 2 }}>
                  <Ionicons
                    name={item.status === 'completed' ? 'checkmark-circle' : item.status === 'in_progress' ? 'ellipse-outline' : 'ellipse-outline'}
                    size={24}
                    color={item.status === 'completed' ? c.success : statusMeta[item.status].color(c)}
                  />
                </Pressable>
                <Pressable style={{ flex: 1 }} onPress={() => openEdit(item)}>
                  <Text style={{ color: c.text, fontWeight: '700', fontSize: 15, textDecorationLine: item.status === 'completed' ? 'line-through' : 'none' }}>{item.title}</Text>
                  {item.description ? <Text style={{ color: c.textMute, fontSize: 13, marginTop: 2 }} numberOfLines={2}>{item.description}</Text> : null}
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: (item.priority === 'high' ? c.danger : item.priority === 'medium' ? c.amber : c.mint) + '22' }}>
                      <Text style={{ color: item.priority === 'high' ? c.danger : item.priority === 'medium' ? c.amber : c.mint, fontSize: 11, fontWeight: '700' }}>{item.priority}</Text>
                    </View>
                    <Text style={{ color: statusMeta[item.status].color(c), fontSize: 11, fontWeight: '700' }}>{statusMeta[item.status].label}</Text>
                    {item.due && <Text style={{ color: c.textMute, fontSize: 11 }}>· {formatWhen(item.due)}</Text>}
                  </View>
                </Pressable>
                <Pressable onPress={() => deleteTask(item.id)} hitSlop={6}>
                  <Ionicons name="trash-outline" size={18} color={c.danger} />
                </Pressable>
              </GlassCard>
            )}
          />
        )}

        <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
          <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, maxHeight: '90%' }}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ alignItems: 'center', marginBottom: 12 }}>
                  <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: c.glassBorder }} />
                </View>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', marginBottom: 16 }}>{editing ? 'Edit task' : 'New task'}</Text>
                <TextInput value={title} onChangeText={setTitle} placeholder="Task title" placeholderTextColor={c.textMute} style={{ color: c.text, backgroundColor: c.inputBg, borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: c.glassBorder }} />
                <TextInput value={desc} onChangeText={setDesc} placeholder="Description (optional)" placeholderTextColor={c.textMute} multiline style={{ color: c.text, backgroundColor: c.inputBg, borderRadius: 12, padding: 14, fontSize: 14, marginTop: 12, minHeight: 70, borderWidth: 1, borderColor: c.glassBorder, textAlignVertical: 'top' }} />
                <Text style={{ color: c.textDim, fontWeight: '700', marginTop: 16, marginBottom: 8 }}>Priority</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                    <Chip key={p} label={p} active={priority === p} onPress={() => setPriority(p)} color={p === 'high' ? c.danger : p === 'medium' ? c.amber : c.mint} />
                  ))}
                </View>
                <View style={{ marginTop: 16 }}>
                  <DateTimeField value={due} onChange={setDue} />
                </View>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
                  <PrimaryButton label="Cancel" variant="ghost" onPress={() => setModal(false)} style={{ flex: 1 }} />
                  <PrimaryButton label={editing ? 'Save' : 'Add task'} icon="checkmark" onPress={save} style={{ flex: 1 }} />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Backdrop>
  );
};
