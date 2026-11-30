import React from 'react';
import { View, ScrollView, StyleSheet, RefreshControlProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';

export const Backdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* decorative gradient blobs */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -120,
          right: -80,
          width: 320,
          height: 320,
          borderRadius: 200,
          backgroundColor: c.violet,
          opacity: c.mode === 'dark' ? 0.22 : 0.16,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 180,
          left: -100,
          width: 300,
          height: 300,
          borderRadius: 200,
          backgroundColor: c.cyan,
          opacity: c.mode === 'dark' ? 0.16 : 0.14,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: -120,
          right: -60,
          width: 280,
          height: 280,
          borderRadius: 200,
          backgroundColor: c.pink,
          opacity: c.mode === 'dark' ? 0.14 : 0.12,
        }}
      />
      {children}
    </View>
  );
};

export const Screen: React.FC<{
  children: React.ReactNode;
  scroll?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  padBottom?: number;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}> = ({ children, scroll = true, refreshControl, padBottom = 24, edges = ['top'] }) => {
  return (
    <Backdrop>
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={{ padding: 18, paddingBottom: padBottom }}
            showsVerticalScrollIndicator={false}
            refreshControl={refreshControl}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{children}</View>
        )}
      </SafeAreaView>
    </Backdrop>
  );
};

export const s = StyleSheet.create({});
