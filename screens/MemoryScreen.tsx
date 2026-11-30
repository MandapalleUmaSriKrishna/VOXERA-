import React, { useState } from 'react';
import { View, Text, Pressable, FlatList, Modal, TextInput, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, EmptyState, PrimaryButton } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { Memory } from '../lib/types';

export const MemoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c } = useTheme();
  const { memories, addMemory, updateMemory, deleteMemory } = useStore();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Memory | null>(null);
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(true);

  const openNew = () => { setEditing(null); setText(''); setConsent(true); setModal(true); };
  const openEdit = (m: Memory) => { setEditing(m); setText(m.text); setConsent(m.consent); setModal(true); };

  const save = () => {
    if (!text.trim() || !consent) return;
    if (editing) updateMemory(editing.id, { text: text.trim(), consent });
    else addMemory({ text: text.trim(), source: 'manual', enabled: true, consent });
    setModal(false);
  };

  const confirmDelete = (id: string) =>
    Alert.alert('Delete memory', 'VOXERA will forget this permanently.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMemory(id) },
    ]);

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Memory</Text>
          <Pressable onPress={openNew} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          <View style={{ flexDirection: 'row', gap: 10, backgroundColor: c.primarySoft, borderRadius: 14, padding: 14, alignItems: 'flex-start' }}>
            <Ionicons name="shield-checkmark" size={20} color={c.primary} />
            <Text style={{ color: c.textDim, fontSize: 12, flex: 1, lineHeight: 18 }}>
              VOXERA only remembers what you explicitly approve. Nothing is stored in long-term memory without your consent, and you can disable or delete any item anytime.
            </Text>
          </View>
        </View>

        {memories.length === 0 ? (
          <EmptyState icon="sparkles-outline" title="No memories yet" subtitle="Say ‘remember that…’ to the assistant, or add one manually." />
        ) : (
          <FlatList
            data={memories}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            renderItem={({ item }) => (
              <GlassCard style={{ marginBottom: 10 } as any}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                  <Ionicons name="bulb" size={20} color={item.enabled ? c.amber : c.textMute} style={{ marginTop: 2 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: item.enabled ? c.text : c.textMute, fontWeight: '600', fontSize: 15 }}>{item.text}</Text>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Ionicons name={item.source === 'voice' ? 'mic' : item.source === 'text' ? 'chatbubble' : 'create'} size={12} color={c.textMute} />
                        <Text style={{ color: c.textMute, fontSize: 11 }}>{item.source}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Ionicons name="checkmark-circle" size={12} color={c.success} />
                        <Text style={{ color: c.textMute, fontSize: 11 }}>consent given</Text>
                      </View>
                    </View>
                  </View>
                  <Switch value={item.enabled} onValueChange={(v) => updateMemory(item.id, { enabled: v })} trackColor={{ true: c.primary, false: c.surfaceAlt }} thumbColor="#fff" />
                </View>
                <View style={{ flexDirection: 'row', gap: 16, marginTop: 10, justifyContent: 'flex-end' }}>
                  <Pressable onPress={() => openEdit(item)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="create-outline" size={16} color={c.primary} />
                    <Text style={{ color: c.primary, fontSize: 13, fontWeight: '600' }}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(item.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="trash-outline" size={16} color={c.danger} />
                    <Text style={{ color: c.danger, fontSize: 13, fontWeight: '600' }}>Delete</Text>
                  </Pressable>
                </View>
              </GlassCard>
            )}
          />
        )}

        <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
          <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22 }}>
              <View style={{ alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: c.glassBorder }} />
              </View>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', marginBottom: 16 }}>{editing ? 'Edit memory' : 'Add memory'}</Text>
              <TextInput value={text} onChangeText={setText} placeholder="e.g. My blood group is O+" placeholderTextColor={c.textMute} multiline style={{ color: c.text, backgroundColor: c.inputBg, borderRadius: 12, padding: 14, fontSize: 15, minHeight: 80, borderWidth: 1, borderColor: c.glassBorder, textAlignVertical: 'top' }} />
              <Pressable onPress={() => setConsent(!consent)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
                <Ionicons name={consent ? 'checkbox' : 'square-outline'} size={22} color={consent ? c.primary : c.textMute} />
                <Text style={{ color: c.textDim, flex: 1, fontSize: 13 }}>I consent to VOXERA storing this in long-term memory.</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                <PrimaryButton label="Cancel" variant="ghost" onPress={() => setModal(false)} style={{ flex: 1 }} />
                <PrimaryButton label="Save" icon="sparkles" onPress={save} disabled={!consent || !text.trim()} style={{ flex: 1 }} />
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Backdrop>
  );
};
