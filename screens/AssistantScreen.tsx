import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { VoiceOrb, OrbState } from '../components/VoiceOrb';
import { MessageBubble } from '../components/MessageBubble';
import { Chip } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { useConversation } from '../lib/useConversation';
import { startListening, stopListening, speak, cancelSpeech, sttAvailable, ttsAvailable } from '../lib/voice';
import { Lang, PendingAction } from '../lib/types';

const langLabels: Record<Lang, string> = { en: 'English', te: 'తెలుగు', mix: 'Mixed' };

export const AssistantScreen: React.FC<{ onTab?: (t: any) => void }> = () => {
  const { c } = useTheme();
  const store = useStore();
  const [convId, setConvId] = useState<string | null>(null);
  const conv = useMemo(() => store.conversations.find((cv) => cv.id === convId), [store.conversations, convId]);
  const { send, processing } = useConversation(conv);
  const [orb, setOrb] = useState<OrbState>('idle');
  const [input, setInput] = useState('');
  const [lang, setLang] = useState<Lang>(store.user?.language || 'mix');
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const stopRef = useRef<() => void>(() => {});

  const voiceOk = sttAvailable();

  useEffect(() => {
    if (!convId) {
      const existing = store.conversations.find((cv) => cv.title === 'Voice session' && cv.messages.length > 0);
      const cv = existing || store.createConversation('Voice session');
      setConvId(cv.id);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [conv?.messages.length, processing]);

  const lastPending: PendingAction | null = useMemo(() => {
    if (!conv) return null;
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      if (conv.messages[i].role === 'assistant') return conv.messages[i].pending || null;
      if (conv.messages[i].role === 'user') break;
    }
    return null;
  }, [conv?.messages]);

  const doSend = async (text: string, mode: 'voice' | 'text') => {
    if (!text.trim()) return;
    setInput('');
    setErrorMsg('');
    setOrb('processing');
    const { reply } = await send(text, mode);
    if (mode === 'voice' && ttsAvailable() && reply) {
      setOrb('speaking');
      speak(reply, lang, () => setOrb('idle'));
    } else {
      setOrb('idle');
    }
  };

  const onMic = () => {
    if (listening) {
      stopRef.current();
      setListening(false);
      return;
    }
    if (!voiceOk) {
      setErrorMsg(
        'Voice input needs a browser with microphone support (Chrome/Edge on desktop or Android). On this device you can type your request below instead.'
      );
      setOrb('error');
      return;
    }
    cancelSpeech();
    setErrorMsg('');
    setInput('');
    setListening(true);
    setOrb('listening');
    stopRef.current = startListening(lang, {
      onPartial: (t) => setInput(t),
      onFinal: (t) => setInput(t),
      onError: (e) => {
        setListening(false);
        setOrb('error');
        setErrorMsg(
          e === 'not-allowed' || e === 'permission-denied'
            ? 'Microphone permission was denied. Please allow mic access and try again.'
            : e === 'no-speech'
            ? "I didn't catch that. Please tap the mic and speak again."
            : 'Something went wrong with voice input. Please try again or type below.'
        );
      },
      onEnd: () => {
        setListening(false);
        setOrb((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
  };

  const quickPrompts = [
    'What are my pending tasks?',
    'Plan my day',
    'Remind me to call mom tomorrow at 6pm',
  ];

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 10 }}>
            <View>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: '900' }}>VOXERA Voice</Text>
              <Text style={{ color: c.textMute, fontSize: 12 }}>Speak naturally — I'll confirm before acting</Text>
            </View>
            <Pressable
              onPress={() => { cancelSpeech(); const cv = store.createConversation('Voice session'); setConvId(cv.id); }}
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.glassBorder }}
            >
              <Ionicons name="add" size={22} color={c.primary} />
            </Pressable>
          </View>

          {/* Language selector */}
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 18, paddingBottom: 6 }}>
            {(['en', 'te', 'mix'] as Lang[]).map((l) => (
              <Chip key={l} label={langLabels[l]} active={lang === l} onPress={() => { setLang(l); store.updateUser({ language: l }); }} />
            ))}
          </View>

          {/* Messages */}
          <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingTop: 10 }} showsVerticalScrollIndicator={false}>
            {(!conv || conv.messages.length === 0) && (
              <View style={{ alignItems: 'center', marginTop: 10 }}>
                <VoiceOrb state={orb} size={150} />
                {!voiceOk && (
                  <View style={{ backgroundColor: c.amber + '22', borderRadius: 14, padding: 12, marginTop: 16, flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                    <Ionicons name="information-circle" size={18} color={c.amber} />
                    <Text style={{ color: c.textDim, fontSize: 12, flex: 1 }}>
                      Live voice capture works best in Chrome/Edge or on Android. You can type your request anytime below.
                    </Text>
                  </View>
                )}
                <View style={{ gap: 8, marginTop: 20, width: '100%' }}>
                  {quickPrompts.map((p) => (
                    <Pressable key={p} onPress={() => doSend(p, 'text')} style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.glassBorder, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Ionicons name="sparkles" size={16} color={c.primary} />
                      <Text style={{ color: c.textDim, fontSize: 14 }}>{p}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {conv?.messages.map((m) => <MessageBubble key={m.id} msg={m} />)}
            {processing && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 44 }}>
                <Text style={{ color: c.textMute, fontStyle: 'italic' }}>VOXERA is thinking…</Text>
              </View>
            )}
          </ScrollView>

          {/* Orb strip when active conversation */}
          {conv && conv.messages.length > 0 && orb !== 'idle' && (
            <View style={{ alignItems: 'center', paddingVertical: 6 }}>
              <VoiceOrb state={orb} size={70} />
            </View>
          )}

          {errorMsg ? (
            <View style={{ marginHorizontal: 18, marginBottom: 6, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Ionicons name="alert-circle" size={15} color={c.danger} />
              <Text style={{ color: c.danger, fontSize: 12, flex: 1 }}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* Pending confirmation */}
          {lastPending && (
            <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 18, marginBottom: 8 }}>
              <Pressable onPress={() => doSend('yes', 'text')} style={{ flex: 1, backgroundColor: c.success, paddingVertical: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '800' }}>Confirm & save</Text>
              </Pressable>
              <Pressable onPress={() => doSend('no', 'text')} style={{ flex: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.glassBorder, paddingVertical: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                <Ionicons name="close" size={18} color={c.danger} />
                <Text style={{ color: c.danger, fontWeight: '800' }}>Cancel</Text>
              </Pressable>
            </View>
          )}

          {/* Input bar */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 18, paddingBottom: Platform.OS === 'web' ? 18 : 10, paddingTop: 4 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: c.inputBg, borderRadius: 24, paddingHorizontal: 16, borderWidth: 1, borderColor: listening ? c.cyan : c.glassBorder }}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={listening ? 'Listening… you can also edit' : 'Type or speak your request…'}
                placeholderTextColor={c.textMute}
                style={{ flex: 1, color: c.text, paddingVertical: 12, fontSize: 15 }}
                multiline
                onSubmitEditing={() => doSend(input, 'text')}
                returnKeyType="send"
                onKeyPress={(e: any) => {
                  if (Platform.OS === 'web' && e?.nativeEvent?.key === 'Enter' && !e?.nativeEvent?.shiftKey) {
                    e.preventDefault?.();
                    doSend(input, 'text');
                  }
                }}
              />
              {input.length > 0 && (
                <Pressable onPress={() => doSend(input, 'text')} hitSlop={8}>
                  <Ionicons name="send" size={20} color={c.primary} />
                </Pressable>
              )}
            </View>
            <Pressable
              onPress={onMic}
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: listening ? c.cyan : c.primary,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: listening ? c.cyan : c.primary,
                shadowOpacity: 0.5,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
              }}
            >
              <Ionicons name={listening ? 'stop' : 'mic'} size={24} color="#fff" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Backdrop>
  );
};
