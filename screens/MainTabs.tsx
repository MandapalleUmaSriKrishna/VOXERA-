import React, { useEffect, useRef, useState } from 'react';
import { View, Platform } from 'react-native';
import { TabBar, TabKey } from '../components/TabBar';
import { DashboardScreen } from './DashboardScreen';
import { AssistantScreen } from './AssistantScreen';
import { TasksScreen } from './TasksScreen';
import { RemindersScreen } from './RemindersScreen';
import { MoreScreen } from './MoreScreen';
import { useStore } from '../lib/store';
import { formatWhen } from '../lib/nlp';

export const MainTabs: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const [tab, setTab] = useState<TabKey>('home');
  const { reminders, updateReminder, addReminder, pushNotification } = useStore();
  const checked = useRef<Set<string>>(new Set());

  // react to navigation param to switch tabs (e.g. from recommendations)
  useEffect(() => {
    const t = route.params?.tab;
    if (t) setTab(t);
  }, [route.params?.tab]);

  // Reminder scheduler + delivery
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      reminders.forEach((r) => {
        if (r.completed || r.delivered) return;
        if (r.time <= now && !checked.current.has(r.id)) {
          checked.current.add(r.id);
          updateReminder(r.id, { delivered: true });
          pushNotification({ type: 'reminder', title: '⏰ Reminder', body: r.text });
          if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
            try {
              if (Notification.permission === 'granted') new Notification('VOXERA reminder', { body: r.text });
              else if (Notification.permission !== 'denied') Notification.requestPermission();
            } catch {}
          }
          // recurring: schedule next occurrence
          if (r.recurring !== 'none') {
            const next = new Date(r.time);
            if (r.recurring === 'daily') next.setDate(next.getDate() + 1);
            if (r.recurring === 'weekly') next.setDate(next.getDate() + 7);
            if (r.recurring === 'monthly') next.setMonth(next.getMonth() + 1);
            addReminder({ text: r.text, time: next.getTime(), recurring: r.recurring });
          }
        }
      });
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [reminders]);

  // request web notif permission once
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') Notification.requestPermission();
      } catch {}
    }
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && <DashboardScreen onTab={setTab} navigation={navigation} />}
        {tab === 'assistant' && <AssistantScreen onTab={setTab} />}
        {tab === 'tasks' && <TasksScreen />}
        {tab === 'reminders' && <RemindersScreen />}
        {tab === 'more' && <MoreScreen navigation={navigation} />}
      </View>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
};
