import React, { useEffect, useRef } from 'react';
import { Animated, View, Easing, Text } from 'react-native';
import { useTheme } from '../lib/theme';

export type OrbState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

const labels: Record<OrbState, string> = {
  idle: 'Tap to speak',
  listening: 'Listening…',
  processing: 'Understanding your request…',
  speaking: 'VOXERA is speaking…',
  error: 'Tap to retry',
};

export const VoiceOrb: React.FC<{ state: OrbState; size?: number; showLabel?: boolean }> = ({
  state,
  size = 180,
  showLabel = true,
}) => {
  const { c } = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anims: Animated.CompositeAnimation[] = [];
    const loop = (val: Animated.Value, dur: number, delay = 0) => {
      const a = Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration: dur, delay, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
      anims.push(a);
      a.start();
    };
    pulse.setValue(0);
    if (state === 'idle') loop(pulse, 1800);
    else if (state === 'listening') {
      loop(wave1, 700);
      loop(wave2, 700, 350);
      loop(pulse, 900);
    } else if (state === 'processing') {
      const s = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true }));
      anims.push(s);
      s.start();
    } else if (state === 'speaking') {
      loop(wave1, 500);
      loop(wave2, 500, 250);
    } else loop(pulse, 1400);
    return () => anims.forEach((a) => a.stop());
  }, [state]);

  const color =
    state === 'error' ? c.danger : state === 'listening' ? c.cyan : state === 'speaking' ? c.mint : c.primary;

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const ring1 = wave1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] });
  const ring2 = wave2.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] });
  const op1 = wave1.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  const op2 = wave2.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] });
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <View style={{ width: size * 2, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {(state === 'listening' || state === 'speaking') && (
          <>
            <Animated.View
              style={{
                position: 'absolute',
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 2,
                borderColor: color,
                transform: [{ scale: ring1 }],
                opacity: op1,
              }}
            />
            <Animated.View
              style={{
                position: 'absolute',
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 2,
                borderColor: color,
                transform: [{ scale: ring2 }],
                opacity: op2,
              }}
            />
          </>
        )}
        <Animated.View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: state === 'processing' ? 1 : scale }],
            shadowColor: color,
            shadowOpacity: 0.6,
            shadowRadius: 40,
            shadowOffset: { width: 0, height: 0 },
            elevation: 12,
          }}
        >
          {/* gradient-like layered circles */}
          <View
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              opacity: 0.18,
            }}
          />
          <Animated.View
            style={{
              width: size * 0.74,
              height: size * 0.74,
              borderRadius: size,
              backgroundColor: color,
              opacity: 0.9,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ rotate: state === 'processing' ? rotate : '0deg' }],
            }}
          >
            <View
              style={{
                width: size * 0.5,
                height: size * 0.5,
                borderRadius: size,
                backgroundColor: c.mode === 'dark' ? '#ffffff22' : '#ffffff66',
                borderWidth: 2,
                borderColor: '#ffffff55',
              }}
            />
          </Animated.View>
        </Animated.View>
      </View>
      {showLabel && <Text style={{ color: c.textDim, fontSize: 15, fontWeight: '600' }}>{labels[state]}</Text>}
    </View>
  );
};
