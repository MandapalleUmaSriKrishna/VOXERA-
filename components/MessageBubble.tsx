import React from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';
import { Msg } from '../lib/types';

export const MessageBubble: React.FC<{ msg: Msg; onCopy?: (t: string) => void }> = ({ msg, onCopy }) => {
  const { c } = useTheme();
  const isUser = msg.role === 'user';
  return (
    <View style={{ flexDirection: 'row', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 12, paddingHorizontal: 2 }}>
      {!isUser && (
        <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginRight: 8, marginTop: 2 }}>
          <Ionicons name="pulse" size={16} color="#fff" />
        </View>
      )}
      <View style={{ maxWidth: '78%' }}>
        <View
          style={{
            backgroundColor: isUser ? c.primary : c.surface,
            borderWidth: isUser ? 0 : 1,
            borderColor: c.glassBorder,
            paddingVertical: 11,
            paddingHorizontal: 14,
            borderRadius: 18,
            borderTopRightRadius: isUser ? 4 : 18,
            borderTopLeftRadius: isUser ? 18 : 4,
            shadowColor: c.shadow,
            shadowOpacity: c.mode === 'dark' ? 0.25 : 0.08,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
          }}
        >
          <Text style={{ color: isUser ? '#fff' : c.text, fontSize: 15, lineHeight: 21 }}>{msg.text}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, justifyContent: isUser ? 'flex-end' : 'flex-start', paddingHorizontal: 4 }}>
          <Text style={{ color: c.textMute, fontSize: 10 }}>
            {new Date(msg.ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </Text>
          {msg.mode === 'voice' && <Ionicons name="mic" size={11} color={c.textMute} />}
          {!isUser && onCopy && (
            <Pressable onPress={() => onCopy(msg.text)} hitSlop={8}>
              <Ionicons name="copy-outline" size={13} color={c.textMute} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
};
