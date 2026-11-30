import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { MessageBubble } from '../components/MessageBubble';
import { EmptyState } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { useConversation } from '../lib/useConversation';
import { PendingAction } from '../lib/types';

export const ChatScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { c } = useTheme();
  const store = useStore();
  const id = route.params?.id as string;
  const conv = useMemo(() => store.conversations.find((cv) => cv.id === id), [store.conversations, id]);
  const { send, processing } = useConversation(conv);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [conv?.messages.length, processing]);

  const lastPending: PendingAction | null = useMemo(() => {
    if (!conv) return null;
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      if (conv.messages[i].role === 'assistant') return conv.messages[i].pending || null;
      if (conv.messages[i].role === 'user') break;
    }
    return null;
  }, [conv?.messages]);

  const doSend = async (text: string) => {
    if (!text.trim()) return;
    setInput('');
    await send(text, 'text');
  };

  const copy = (t: string) => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && (navigator as any)?.clipboard) {
      (navigator as any).clipboard.writeText(t);
    }
  };

  if (!conv) {
    return (
      <Backdrop>
        <SafeAreaView style={{ flex: 1 }}>
          <EmptyState icon="chatbubbles-outline" title="Conversation not found" />
        </SafeAreaView>
      </Backdrop>
    );
  }

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
              <Ionicons name="chevron-back" size={26} color={c.text} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }} numberOfLines={1}>{conv.title}</Text>
              <Text style={{ color: c.textMute, fontSize: 12 }}>{conv.messages.length} messages</Text>
            </View>
          </View>

          <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
            {conv.messages.length === 0 && (
              <EmptyState icon="chatbubble-ellipses-outline" title="Start the conversation" subtitle="Type a message below to begin chatting with VOXERA." />
            )}
            {conv.messages.map((m) => (
              <MessageBubble key={m.id} msg={m} onCopy={copy} />
            ))}
            {processing && <Text style={{ color: c.textMute, fontStyle: 'italic', marginLeft: 44 }}>VOXERA is thinking…</Text>}
          </ScrollView>

          {lastPending && (
            <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 8 }}>
              <Pressable onPress={() => doSend('yes')} style={{ flex: 1, backgroundColor: c.success, paddingVertical: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '800' }}>Confirm & save</Text>
              </Pressable>
              <Pressable onPress={() => doSend('no')} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.glassBorder, paddingVertical: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Ionicons name="close" size={18} color={c.danger} />
                <Text style={{ color: c.danger, fontWeight: '800' }}>Cancel</Text>
              </Pressable>
            </View>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: Platform.OS === 'web' ? 18 : 10, paddingTop: 4 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: c.inputBg, borderRadius: 24, paddingHorizontal: 16, borderWidth: 1, borderColor: c.glassBorder }}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Message VOXERA…"
                placeholderTextColor={c.textMute}
                style={{ flex: 1, color: c.text, paddingVertical: 12, fontSize: 15 }}
                multiline
                returnKeyType="send"
                onSubmitEditing={() => doSend(input)}
                onKeyPress={(e: any) => {
                  if (Platform.OS === 'web' && e?.nativeEvent?.key === 'Enter' && !e?.nativeEvent?.shiftKey) {
                    e.preventDefault?.();
                    doSend(input);
                  }
                }}
              />
            </View>
            <Pressable onPress={() => doSend(input)} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="send" size={20} color="#fff" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Backdrop>
  );
};
