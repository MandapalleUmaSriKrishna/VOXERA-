import React, { useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';

// Returns epoch ms or null. Lets user pick a relative day + time.
export const DateTimeField: React.FC<{ value: number | null; onChange: (v: number | null) => void }> = ({ value, onChange }) => {
  const { c } = useTheme();
  const base = value ? new Date(value) : null;
  const [enabled, setEnabled] = useState(!!value);

  const dayOptions = [
    { label: 'Today', offset: 0 },
    { label: 'Tomorrow', offset: 1 },
    { label: 'In 2 days', offset: 2 },
    { label: 'Next week', offset: 7 },
  ];

  const compute = (offset: number, h: number, m: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };

  const selectedOffset = base ? Math.round((startOfDay(base) - startOfDay(new Date())) / 86400000) : 0;
  const hour = base ? base.getHours() : 9;
  const minute = base ? base.getMinutes() : 0;

  const update = (offset: number, h: number, m: number) => onChange(compute(offset, h, m));

  if (!enabled) {
    return (
      <Pressable
        onPress={() => { setEnabled(true); update(0, 9, 0); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.inputBg, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: c.glassBorder }}
      >
        <Ionicons name="calendar-outline" size={18} color={c.textMute} />
        <Text style={{ color: c.textMute, flex: 1 }}>Set date & time (optional)</Text>
        <Ionicons name="add" size={18} color={c.primary} />
      </Pressable>
    );
  }

  const timeChips = [
    { label: '9:00 AM', h: 9, m: 0 },
    { label: '12:00 PM', h: 12, m: 0 },
    { label: '3:00 PM', h: 15, m: 0 },
    { label: '6:00 PM', h: 18, m: 0 },
    { label: '9:00 PM', h: 21, m: 0 },
  ];

  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? 'AM' : 'PM';

  const setH = (txt: string) => {
    const n = parseInt(txt || '0', 10);
    if (isNaN(n)) return;
    let hh = Math.min(12, Math.max(1, n));
    const newHour = ampm === 'PM' ? (hh === 12 ? 12 : hh + 12) : hh === 12 ? 0 : hh;
    update(selectedOffset, newHour, minute);
  };
  const setM = (txt: string) => {
    const n = parseInt(txt || '0', 10);
    if (isNaN(n)) return;
    update(selectedOffset, hour, Math.min(59, Math.max(0, n)));
  };
  const toggleAmPm = () => {
    const newHour = ampm === 'AM' ? hour + 12 : hour - 12;
    update(selectedOffset, (newHour + 24) % 24, minute);
  };

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: c.textDim, fontSize: 13, fontWeight: '700' }}>DATE</Text>
        <Pressable onPress={() => { setEnabled(false); onChange(null); }}>
          <Text style={{ color: c.danger, fontSize: 12, fontWeight: '600' }}>Clear</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {dayOptions.map((d) => (
          <Pressable key={d.label} onPress={() => update(d.offset, hour, minute)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: selectedOffset === d.offset ? c.primary : c.surfaceAlt, borderWidth: 1, borderColor: selectedOffset === d.offset ? c.primary : c.glassBorder }}>
            <Text style={{ color: selectedOffset === d.offset ? '#fff' : c.textDim, fontSize: 13, fontWeight: '600' }}>{d.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: c.textDim, fontSize: 13, fontWeight: '700', marginTop: 4 }}>TIME</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput keyboardType="number-pad" value={String(h12)} onChangeText={setH} style={{ width: 54, textAlign: 'center', color: c.text, backgroundColor: c.inputBg, borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: c.glassBorder, fontSize: 16, fontWeight: '700' }} />
        <Text style={{ color: c.text, fontWeight: '800', fontSize: 18 }}>:</Text>
        <TextInput keyboardType="number-pad" value={String(minute).padStart(2, '0')} onChangeText={setM} style={{ width: 54, textAlign: 'center', color: c.text, backgroundColor: c.inputBg, borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: c.glassBorder, fontSize: 16, fontWeight: '700' }} />
        <Pressable onPress={toggleAmPm} style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: c.primarySoft }}>
          <Text style={{ color: c.primary, fontWeight: '800' }}>{ampm}</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {timeChips.map((t) => (
          <Pressable key={t.label} onPress={() => update(selectedOffset, t.h, t.m)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: c.surfaceAlt, borderWidth: 1, borderColor: c.glassBorder }}>
            <Text style={{ color: c.textDim, fontSize: 12 }}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}
