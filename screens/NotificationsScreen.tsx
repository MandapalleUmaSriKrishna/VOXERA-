import React from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, EmptyState } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

export const NotificationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const { notifications, markNotificationRead, clearNotifications } = useStore();
  const icon = (t: string) => (t === 'reminder' ? 'alarm' : t === 'task' ? 'checkbox' : 'information-circle');
  const color = (t: string) => (t === 'reminder' ? c.cyan : t === 'task' ? c.mint : c.primary);

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Notifications</Text>
          {notifications.length > 0 && (
            <Pressable onPress={clearNotifications}>
              <Text style={{ color: c.danger, fontWeight: '600', fontSize: 13 }}>Clear all</Text>
            </Pressable>
          )}
        </View>
        {notifications.length === 0 ? (
          <EmptyState icon="notifications-off-outline" title="All caught up" subtitle="Your reminder and task alerts will appear here." />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            renderItem={({ item }) => (
              <GlassCard style={{ marginBottom: 10, opacity: item.read ? 0.7 : 1 } as any} onPress={() => markNotificationRead(item.id)}>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                  <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: color(item.type) + '22', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={icon(item.type) as any} size={20} color={color(item.type)} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontWeight: '800', fontSize: 14 }}>{item.title}</Text>
                    <Text style={{ color: c.textDim, fontSize: 13, marginTop: 2 }}>{item.body}</Text>
                    <Text style={{ color: c.textMute, fontSize: 11, marginTop: 4 }}>{new Date(item.ts).toLocaleString()}</Text>
                  </View>
                  {!item.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary, marginTop: 4 }} />}
                </View>
              </GlassCard>
            )}
          />
        )}
      </SafeAreaView>
    </Backdrop>
  );
};
