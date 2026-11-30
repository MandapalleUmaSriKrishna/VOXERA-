import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { GlassCard, PrimaryButton, Chip } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';
import { Lang } from '../lib/types';

const langLabels: Record<Lang, string> = { en: 'English', te: 'తెలుగు (Telugu)', mix: 'Telugu + English' };

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { c, pref, setPref } = useTheme();
  const { user, updateUser, logout } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [editing, setEditing] = useState(false);

  const saveName = () => { if (name.trim()) updateUser({ name: name.trim() }); setEditing(false); };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={c.text} />
          </Pressable>
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '900', flex: 1 }}>Profile & Settings</Text>
        </View>

        <View style={{ padding: 16, gap: 16 }}>
          <GlassCard style={{ alignItems: 'center', gap: 10 } as any}>
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 30, fontWeight: '900' }}>{(user?.name || 'U').charAt(0).toUpperCase()}</Text>
            </View>
            {editing ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', width: '100%' }}>
                <TextInput value={name} onChangeText={setName} autoFocus style={{ flex: 1, color: c.text, backgroundColor: c.inputBg, borderRadius: 10, padding: 10, textAlign: 'center', fontWeight: '700', borderWidth: 1, borderColor: c.glassBorder }} />
                <Pressable onPress={saveName}><Ionicons name="checkmark-circle" size={28} color={c.success} /></Pressable>
              </View>
            ) : (
              <Pressable onPress={() => setEditing(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{user?.name}</Text>
                <Ionicons name="create-outline" size={18} color={c.primary} />
              </Pressable>
            )}
            <Text style={{ color: c.textMute, fontSize: 13 }}>{user?.email}</Text>
            <Text style={{ color: c.textMute, fontSize: 11 }}>Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</Text>
          </GlassCard>

          <GlassCard>
            <Text style={{ color: c.textDim, fontWeight: '700', marginBottom: 10 }}>Default language</Text>
            <View style={{ gap: 8 }}>
              {(['mix', 'en', 'te'] as Lang[]).map((l) => (
                <Pressable key={l} onPress={() => updateUser({ language: l })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: user?.language === l ? c.primarySoft : 'transparent' }}>
                  <Ionicons name={user?.language === l ? 'radio-button-on' : 'radio-button-off'} size={20} color={user?.language === l ? c.primary : c.textMute} />
                  <Text style={{ color: c.text, fontWeight: '600' }}>{langLabels[l]}</Text>
                </Pressable>
              ))}
            </View>
          </GlassCard>

          <GlassCard>
            <Text style={{ color: c.textDim, fontWeight: '700', marginBottom: 10 }}>Theme</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['light', 'dark', 'system'] as const).map((m) => (
                <Pressable key={m} onPress={() => setPref(m)} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: pref === m ? c.primary : c.surfaceAlt, borderWidth: 1, borderColor: pref === m ? c.primary : c.glassBorder }}>
                  <Ionicons name={m === 'light' ? 'sunny' : m === 'dark' ? 'moon' : 'phone-portrait'} size={18} color={pref === m ? '#fff' : c.textDim} />
                  <Text style={{ color: pref === m ? '#fff' : c.textDim, fontSize: 12, fontWeight: '600', marginTop: 4, textTransform: 'capitalize' }}>{m}</Text>
                </Pressable>
              ))}
            </View>
          </GlassCard>

          <PrimaryButton
            label="Log out"
            icon="log-out"
            variant="danger"
            onPress={() => Alert.alert('Log out', 'Are you sure you want to log out?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: logout }])}
          />
        </View>
      </SafeAreaView>
    </Backdrop>
  );
};
