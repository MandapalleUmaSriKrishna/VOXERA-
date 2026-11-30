import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';

import { ThemeProvider, useTheme } from './lib/theme';
import { StoreProvider, useStore } from './lib/store';

import { LandingScreen } from './screens/LandingScreen';
import { AuthScreen } from './screens/AuthScreen';
import { MainTabs } from './screens/MainTabs';
import { ChatScreen } from './screens/ChatScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { MemoryScreen } from './screens/MemoryScreen';
import { RecommendationsScreen } from './screens/RecommendationsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { HelpScreen } from './screens/HelpScreen';

const Stack = createNativeStackNavigator();

function Root() {
  const { c } = useTheme();
  const { ready, user } = useStore();

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <ActivityIndicator size="large" color={c.primary} />
        <Text style={{ color: c.textDim, fontWeight: '700', letterSpacing: 1 }}>VOXERA</Text>
      </View>
    );
  }

  const navTheme = {
    ...(c.mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(c.mode === 'dark' ? DarkTheme : DefaultTheme).colors,
      background: c.bg,
      card: c.bg,
      text: c.text,
      primary: c.primary,
      border: c.glassBorder,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={c.mode === 'dark' ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        {!user ? (
          <>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Auth" component={AuthScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen name="Memory" component={MemoryScreen} />
            <Stack.Screen name="Recommendations" component={RecommendationsScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Privacy" component={PrivacyScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ ...Ionicons.font });
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StoreProvider>
          <Root />
        </StoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
