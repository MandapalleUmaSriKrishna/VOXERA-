import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Palette = {
  mode: 'light' | 'dark';
  bg: string;
  bgAlt: string;
  surface: string;
  surfaceAlt: string;
  glass: string;
  glassBorder: string;
  text: string;
  textDim: string;
  textMute: string;
  primary: string;
  primarySoft: string;
  cyan: string;
  cyanSoft: string;
  violet: string;
  pink: string;
  mint: string;
  amber: string;
  danger: string;
  success: string;
  shadow: string;
  tabBar: string;
  inputBg: string;
};

const light: Palette = {
  mode: 'light',
  bg: '#F3F1FF',
  bgAlt: '#ECF2FF',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F5FF',
  glass: 'rgba(255,255,255,0.72)',
  glassBorder: 'rgba(124,92,255,0.14)',
  text: '#1E1B33',
  textDim: '#524F6B',
  textMute: '#8A87A3',
  primary: '#7C5CFF',
  primarySoft: '#EDE7FF',
  cyan: '#2BD9D1',
  cyanSoft: '#DDFBF9',
  violet: '#9A6CFF',
  pink: '#FF8FB1',
  mint: '#58D6A8',
  amber: '#FFB65C',
  danger: '#FF6B81',
  success: '#34C98A',
  shadow: '#7C5CFF',
  tabBar: 'rgba(255,255,255,0.92)',
  inputBg: '#F2EEFF',
};

const dark: Palette = {
  mode: 'dark',
  bg: '#0C0A1F',
  bgAlt: '#120F2B',
  surface: '#1A1733',
  surfaceAlt: '#211D40',
  glass: 'rgba(32,28,64,0.66)',
  glassBorder: 'rgba(154,108,255,0.22)',
  text: '#F3F1FF',
  textDim: '#BDB8DC',
  textMute: '#8580A8',
  primary: '#9A6CFF',
  primarySoft: '#241F4A',
  cyan: '#3DE4DB',
  cyanSoft: '#123536',
  violet: '#B48CFF',
  pink: '#FF9DBC',
  mint: '#5FE4B5',
  amber: '#FFC06E',
  danger: '#FF7A8E',
  success: '#44D89A',
  shadow: '#000000',
  tabBar: 'rgba(18,15,43,0.92)',
  inputBg: '#201C40',
};

type ThemePref = 'system' | 'light' | 'dark';

type Ctx = {
  c: Palette;
  pref: ThemePref;
  setPref: (p: ThemePref) => void;
};

const ThemeContext = createContext<Ctx>({ c: light, pref: 'system', setPref: () => {} });

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const system = useColorScheme();
  const [pref, setPrefState] = useState<ThemePref>('light');

  useEffect(() => {
    AsyncStorage.getItem('voxera.theme').then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setPrefState(v);
    });
  }, []);

  const setPref = useCallback((p: ThemePref) => {
    setPrefState(p);
    AsyncStorage.setItem('voxera.theme', p);
  }, []);

  const mode = pref === 'system' ? (system === 'dark' ? 'dark' : 'light') : pref;
  const c = mode === 'dark' ? dark : light;

  return <ThemeContext.Provider value={{ c, pref, setPref }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
