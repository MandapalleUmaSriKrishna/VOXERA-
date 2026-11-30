import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, EmptyState, PrimaryButton } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

export const HistoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const { conversations, createConversation, deleteConversation, updateConversation } = useStore();
  const [q, setQ] = useState('');
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const filtered = conversations.filter(
    (cv) => cv.title.toLowerCase().includes(q.toLowerCase()) || cv.messages.some((m) => m.text.toLowerCase().includes(q.toLowerCase()))
  );

  const newChat = () => {
    const cv = createConversation('New conversation');
    navigation.navigate('Chat', { id: cv.id });
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete conversation', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteConversation(id) },
    ]);
  };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Conversations</Text>
          <Pressable onPress={newChat} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.inputBg, borderRadius: 14, paddingHorizontal: 14, marginHorizontal: 16, marginBottom: 10, borderWidth: 1, borderColor: c.glassBorder }}>
          <Ionicons name="search" size={18} color={c.textMute} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search conversations…" placeholderTextColor={c.textMute} style={{ flex: 1, color: c.text, paddingVertical: 12, marginLeft: 8 }} />
        </View>

        {filtered.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <EmptyState icon="chatbubbles-outline" title="No conversations yet" subtitle="Start a new chat to see it here." />
            <View style={{ paddingHorizontal: 40 }}>
              <PrimaryButton label="New conversation" icon="add" onPress={newChat} />
            </View>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
            renderItem={({ item }) => (
              <GlassCard style={{ marginBottom: 10 } as any} onPress={() => navigation.navigate('Chat', { id: item.id })}>
                {renaming === item.id ? (
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TextInput
                      value={renameText}
                      onChangeText={setRenameText}
                      autoFocus
                      style={{ flex: 1, color: c.text, borderBottomWidth: 1, borderColor: c.primary, paddingVertical: 4 }}
                    />
                    <Pressable onPress={() => { updateConversation(item.id, { title: renameText || item.title }); setRenaming(null); }}>
                      <Ionicons name="checkmark" size={22} color={c.success} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="chatbubble-ellipses" size={20} color={c.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: c.text, fontWeight: '700' }} numberOfLines={1}>{item.title}</Text>
                      <Text style={{ color: c.textMute, fontSize: 12, marginTop: 2 }}>
                        {item.messages.length} messages · {new Date(item.updatedAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Pressable onPress={() => { setRenaming(item.id); setRenameText(item.title); }} hitSlop={8} style={{ padding: 4 }}>
                      <Ionicons name="create-outline" size={18} color={c.textMute} />
                    </Pressable>
                    <Pressable onPress={() => confirmDelete(item.id)} hitSlop={8} style={{ padding: 4 }}>
                      <Ionicons name="trash-outline" size={18} color={c.danger} />
                    </Pressable>
                  </View>
                )}
              </GlassCard>
            )}
          />
        )}
      </SafeAreaView>
    </Backdrop>
  );
};
