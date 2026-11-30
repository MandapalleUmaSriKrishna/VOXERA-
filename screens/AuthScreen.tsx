import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Backdrop } from '../components/Screen';
import { PrimaryButton, GlassCard } from '../components/ui';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

type Mode = 'login' | 'register' | 'forgot';

export const AuthScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { c } = useTheme();
  const { register, login, updateUser } = useStore();
  const [mode, setMode] = useState<Mode>(route.params?.mode || 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPass, setNewPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const field = (props: any) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: c.inputBg,
        borderRadius: 14,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: c.glassBorder,
        gap: 10,
      }}
    >
      <Ionicons name={props.icon} size={18} color={c.textMute} />
      <TextInput
        {...props}
        placeholderTextColor={c.textMute}
        style={{ flex: 1, color: c.text, paddingVertical: 14, fontSize: 15 }}
      />
    </View>
  );

  const submit = async () => {
    setError('');
    if (mode === 'forgot') {
      if (!email.trim() || !newPass.trim()) return setError('Enter your email and a new password.');
      const res = await resetPassword(email.trim().toLowerCase(), newPass);
      if (!res.ok) return setError(res.error || 'Reset failed.');
      setMode('login');
      setPassword('');
      Alert.alert('Password reset', 'Your password has been updated. Please log in.');
      return;
    }
    if (!email.trim() || !password.trim()) return setError('Please fill in all fields.');
    if (mode === 'register' && !name.trim()) return setError('Please enter your name.');
    if (password.length < 4) return setError('Password must be at least 4 characters.');
    setLoading(true);
    const res =
      mode === 'register'
        ? await register({ name: name.trim(), email: email.trim().toLowerCase(), password, language: 'mix' })
        : await login(email.trim().toLowerCase(), password);
    setLoading(false);
    if (!res.ok) setError(res.error || 'Something went wrong.');
  };

  const titles: Record<Mode, string> = {
    login: 'Welcome back',
    register: 'Create your account',
    forgot: 'Reset your password',
  };
  const subtitles: Record<Mode, string> = {
    login: 'Log in to continue your conversation with VOXERA.',
    register: 'Join VOXERA and start speaking naturally.',
    forgot: 'Enter your email and choose a new password.',
  };

  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 22, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
            <Pressable onPress={() => navigation.goBack()} style={{ marginBottom: 20 }}>
              <Ionicons name="chevron-back" size={26} color={c.text} />
            </Pressable>

            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <View style={{ width: 60, height: 60, borderRadius: 18, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="pulse" size={30} color="#fff" />
              </View>
            </View>

            <Text style={{ color: c.text, fontSize: 28, fontWeight: '900', textAlign: 'center' }}>{titles[mode]}</Text>
            <Text style={{ color: c.textDim, fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 24 }}>{subtitles[mode]}</Text>

            <GlassCard style={{ gap: 14 } as any}>
              {mode === 'register' && field({ icon: 'person', placeholder: 'Full name', value: name, onChangeText: setName, autoCapitalize: 'words' })}
              {field({ icon: 'mail', placeholder: 'Email address', value: email, onChangeText: setEmail, keyboardType: 'email-address', autoCapitalize: 'none' })}
              {mode !== 'forgot' &&
                field({ icon: 'lock-closed', placeholder: 'Password', value: password, onChangeText: setPassword, secureTextEntry: true })}
              {mode === 'forgot' &&
                field({ icon: 'key', placeholder: 'New password', value: newPass, onChangeText: setNewPass, secureTextEntry: true })}

              {error ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="alert-circle" size={16} color={c.danger} />
                  <Text style={{ color: c.danger, fontSize: 13, flex: 1 }}>{error}</Text>
                </View>
              ) : null}

              <PrimaryButton
                label={mode === 'login' ? 'Log in' : mode === 'register' ? 'Create account' : 'Reset password'}
                icon={mode === 'register' ? 'person-add' : mode === 'forgot' ? 'key' : 'log-in'}
                loading={loading}
                onPress={submit}
              />

              {mode === 'login' && (
                <Pressable onPress={() => { setError(''); setMode('forgot'); }}>
                  <Text style={{ color: c.primary, textAlign: 'center', fontSize: 13, fontWeight: '600' }}>Forgot password?</Text>
                </Pressable>
              )}
            </GlassCard>

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 6 }}>
              <Text style={{ color: c.textMute, fontSize: 14 }}>
                {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}
              </Text>
              <Pressable onPress={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }}>
                <Text style={{ color: c.primary, fontSize: 14, fontWeight: '700' }}>{mode === 'register' ? 'Log in' : 'Sign up'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Backdrop>
  );
};

import AsyncStorage from '@react-native-async-storage/async-storage';
async function resetPassword(email: string, newPass: string): Promise<{ ok: boolean; error?: string }> {
  const raw = await AsyncStorage.getItem(`voxera.user.${email}`);
  if (!raw) return { ok: false, error: 'No account found for this email.' };
  const user = JSON.parse(raw);
  user.password = newPass;
  await AsyncStorage.setItem(`voxera.user.${email}`, JSON.stringify(user));
  return { ok: true };
}
