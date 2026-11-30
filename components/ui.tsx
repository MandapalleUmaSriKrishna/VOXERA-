import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';

export const GlassCard: React.FC<{ children: React.ReactNode; style?: ViewStyle | ViewStyle[]; onPress?: () => void }> = ({
  children,
  style,
  onPress,
}) => {
  const { c } = useTheme();
  const inner = (
    <View
      style={[
        {
          backgroundColor: c.glass,
          borderColor: c.glassBorder,
          borderWidth: 1,
          borderRadius: 22,
          padding: 16,
          shadowColor: c.shadow,
          shadowOpacity: c.mode === 'dark' ? 0.35 : 0.1,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        },
        style as any,
      ]}
    >
      {children}
    </View>
  );
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
        {inner}
      </Pressable>
    );
  return inner;
};

export const PrimaryButton: React.FC<{
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  variant?: 'solid' | 'ghost' | 'danger';
}> = ({ label, onPress, icon, loading, disabled, style, variant = 'solid' }) => {
  const { c } = useTheme();
  const bg = variant === 'solid' ? c.primary : variant === 'danger' ? c.danger : 'transparent';
  const fg = variant === 'ghost' ? c.primary : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          borderColor: c.primary,
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
          shadowColor: c.primary,
          shadowOpacity: variant === 'solid' ? 0.4 : 0,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <Text style={{ color: fg, fontWeight: '700', fontSize: 15 }}>{label}</Text>
        </>
      )}
    </Pressable>
  );
};

export const Chip: React.FC<{ label: string; active?: boolean; onPress?: () => void; color?: string }> = ({ label, active, onPress, color }) => {
  const { c } = useTheme();
  const accent = color || c.primary;
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: active ? accent : c.surfaceAlt,
        borderWidth: 1,
        borderColor: active ? accent : c.glassBorder,
      }}
    >
      <Text style={{ color: active ? '#fff' : c.textDim, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
};

export const SectionTitle: React.FC<{ title: string; icon?: keyof typeof Ionicons.glyphMap; right?: React.ReactNode }> = ({ title, icon, right }) => {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginTop: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {icon && <Ionicons name={icon} size={18} color={c.primary} />}
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>{title}</Text>
      </View>
      {right}
    </View>
  );
};

export const EmptyState: React.FC<{ icon: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48, gap: 10 }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={32} color={c.primary} />
      </View>
      <Text style={{ color: c.text, fontSize: 16, fontWeight: '700' }}>{title}</Text>
      {subtitle && <Text style={{ color: c.textMute, fontSize: 13, textAlign: 'center', maxWidth: 260 }}>{subtitle}</Text>}
    </View>
  );
};

export const styles = StyleSheet.create({});
