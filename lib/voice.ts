import { Platform } from 'react-native';
import { Lang } from './types';

// Web Speech API wrapper. On native (no key provided) we expose availability flags
// so the UI can show a clear setup message instead of faking functionality.

type W = any;
const g: W = typeof globalThis !== 'undefined' ? (globalThis as any) : {};

export const sttAvailable = (): boolean => {
  if (Platform.OS !== 'web') return false;
  return !!(g.webkitSpeechRecognition || g.SpeechRecognition);
};

export const ttsAvailable = (): boolean => {
  if (Platform.OS !== 'web') return false;
  return !!(g.speechSynthesis && g.SpeechSynthesisUtterance);
};

const langCode = (lang: Lang): string => {
  switch (lang) {
    case 'te':
      return 'te-IN';
    case 'mix':
      return 'en-IN';
    default:
      return 'en-IN';
  }
};

export type SttHandlers = {
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
  onEnd?: () => void;
};

let recognition: any = null;

export function startListening(lang: Lang, h: SttHandlers): () => void {
  if (!sttAvailable()) {
    h.onError('unavailable');
    return () => {};
  }
  const Rec = g.webkitSpeechRecognition || g.SpeechRecognition;
  recognition = new Rec();
  recognition.lang = langCode(lang);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalText = '';
  recognition.onresult = (e: any) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) finalText += res[0].transcript;
      else interim += res[0].transcript;
    }
    if (interim && h.onPartial) h.onPartial(interim);
  };
  recognition.onerror = (e: any) => {
    h.onError(e.error || 'error');
  };
  recognition.onend = () => {
    if (finalText.trim()) h.onFinal(finalText.trim());
    if (h.onEnd) h.onEnd();
  };
  try {
    recognition.start();
  } catch (err) {
    h.onError('start_failed');
  }
  return () => {
    try {
      recognition && recognition.stop();
    } catch {}
  };
}

export function stopListening() {
  try {
    recognition && recognition.stop();
  } catch {}
}

export function speak(text: string, lang: Lang, onEnd?: () => void) {
  if (!ttsAvailable()) {
    onEnd && onEnd();
    return;
  }
  try {
    g.speechSynthesis.cancel();
    const u = new g.SpeechSynthesisUtterance(text);
    u.lang = langCode(lang);
    u.rate = 1;
    u.pitch = 1.05;
    const voices = g.speechSynthesis.getVoices();
    const match = voices.find((v: any) => v.lang === langCode(lang)) || voices.find((v: any) => v.lang.startsWith('en'));
    if (match) u.voice = match;
    u.onend = () => onEnd && onEnd();
    g.speechSynthesis.speak(u);
  } catch {
    onEnd && onEnd();
  }
}

export function cancelSpeech() {
  try {
    ttsAvailable() && g.speechSynthesis.cancel();
  } catch {}
}
