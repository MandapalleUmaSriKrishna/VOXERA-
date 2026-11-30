import { Lang, PendingAction, Priority, Reminder } from './types';

// ---------- Language detection ----------
const teluguScript = /[\u0C00-\u0C7F]/;
const teluguRomanWords = [
  'repu', 'repu', 'ela', 'cheyyi', 'cheyyali', 'cheyali', 'ki', 'ivala', 'ivaala',
  'inka', 'nenu', 'naku', 'nuvvu', 'meeru', 'emi', 'enti', ' enti', 'ledu', 'kavali',
  'undi', 'unnai', 'chey', 'gurtu', 'pettu', 'pettali', 'remind', 'morning', 'night',
  'reyi', 'pagalu', 'sayantram', 'uday', 'udayam', 'ratri', 'manchi', 'baagundi',
  'ento', 'eppudu', 'ekkada', 'evaru', 'task', 'pani', 'panulu', 'gurthu',
];

export function detectLang(text: string): Lang {
  const t = text.toLowerCase();
  const hasScript = teluguScript.test(text);
  const words = t.split(/\s+/);
  const teluguHits = words.filter((w) => teluguRomanWords.includes(w.replace(/[^a-z]/g, ''))).length;
  const englishHits = words.filter((w) => /^[a-z]+$/.test(w) && !teluguRomanWords.includes(w)).length;
  if (hasScript && englishHits > 1) return 'mix';
  if (hasScript) return 'te';
  if (teluguHits >= 1 && englishHits >= 1) return 'mix';
  if (teluguHits >= 1 && englishHits === 0) return 'te';
  return 'en';
}

// ---------- Time / date resolution ----------
const dayWords: Record<string, number> = {
  today: 0, ivala: 0, ivaala: 0, ivvala: 0,
  tomorrow: 1, repu: 1, reepu: 1,
  'day after tomorrow': 2, ellundi: 2,
};

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export type TimeParse = { time: number | null; dateMentioned: boolean; timeMentioned: boolean; label: string };

export function parseDateTime(raw: string, now = new Date()): TimeParse {
  const text = ' ' + raw.toLowerCase() + ' ';
  let base = startOfDay(now);
  let dateMentioned = false;
  let timeMentioned = false;

  // relative day
  if (/\bday after tomorrow\b|\bellundi\b/.test(text)) {
    base.setDate(base.getDate() + 2);
    dateMentioned = true;
  } else if (/\btomorrow\b|\brepu\b|\breepu\b/.test(text)) {
    base.setDate(base.getDate() + 1);
    dateMentioned = true;
  } else if (/\btoday\b|\bivala\b|\bivaala\b|\bivvala\b/.test(text)) {
    dateMentioned = true;
  }

  // weekday names
  const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  weekdays.forEach((wd, idx) => {
    if (new RegExp('\\b' + wd + '\\b').test(text)) {
      const cur = now.getDay();
      let diff = (idx - cur + 7) % 7;
      if (diff === 0) diff = 7;
      base = startOfDay(now);
      base.setDate(base.getDate() + diff);
      dateMentioned = true;
    }
  });

  // explicit time e.g. 9, 9am, 9:30, 9 am, 9 ki
  let hour: number | null = null;
  let minute = 0;
  const timeMatch = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m|p\.m)?\b/);
  if (timeMatch) {
    const h = parseInt(timeMatch[1], 10);
    if (h >= 0 && h <= 23) {
      hour = h;
      if (timeMatch[2]) minute = parseInt(timeMatch[2], 10);
      const ap = timeMatch[3];
      if (ap && ap.startsWith('p') && hour < 12) hour += 12;
      if (ap && ap.startsWith('a') && hour === 12) hour = 0;
      timeMentioned = true;
    }
  }

  // part-of-day adjustments
  const morning = /\bmorning\b|\budayam\b|\buday\b/.test(text);
  const afternoon = /\bafternoon\b|\bmadhyanam\b|\bpagalu\b/.test(text);
  const evening = /\bevening\b|\bsayantram\b|\bsaayantram\b/.test(text);
  const night = /\bnight\b|\bratri\b|\breyi\b/.test(text);
  const noon = /\bnoon\b/.test(text);

  if (hour !== null) {
    // apply period to ambiguous 1-12 hour
    if ((evening || night) && hour < 12) hour += 12;
    if (afternoon && hour < 12 && hour !== 12) hour += 12;
    if (morning && hour === 12) hour = 0;
  } else if (morning || afternoon || evening || night || noon) {
    timeMentioned = false; // part of day only, no exact time
    if (morning) hour = 9;
    else if (noon) hour = 12;
    else if (afternoon) hour = 15;
    else if (evening) hour = 18;
    else if (night) hour = 21;
  }

  let time: number | null = null;
  if (hour !== null) {
    const d = new Date(base);
    d.setHours(hour, minute, 0, 0);
    if (!dateMentioned && d.getTime() < now.getTime()) {
      d.setDate(d.getDate() + 1); // next occurrence today -> tomorrow
    }
    time = d.getTime();
  } else if (dateMentioned) {
    const d = new Date(base);
    d.setHours(9, 0, 0, 0);
    time = d.getTime();
    timeMentioned = false;
  }

  return { time, dateMentioned, timeMentioned, label: formatWhen(time) };
}

export function formatWhen(time: number | null): string {
  if (!time) return 'no time set';
  const d = new Date(time);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const tmr = new Date(now);
  tmr.setDate(now.getDate() + 1);
  const isTmr = d.toDateString() === tmr.toDateString();
  const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  if (sameDay) return `Today at ${timeStr}`;
  if (isTmr) return `Tomorrow at ${timeStr}`;
  return `${dateStr} at ${timeStr}`;
}

// ---------- Intent ----------
export type Intent =
  | { type: 'reminder'; action: PendingAction & { kind: 'reminder' }; needsTime: boolean }
  | { type: 'task'; action: PendingAction & { kind: 'task' } }
  | { type: 'memory'; action: PendingAction & { kind: 'memory' } }
  | { type: 'list_tasks' }
  | { type: 'list_reminders' }
  | { type: 'plan_day' }
  | { type: 'greeting' }
  | { type: 'thanks' }
  | { type: 'affirm' }
  | { type: 'deny' }
  | { type: 'help' }
  | { type: 'smalltalk'; answer: string }
  | { type: 'unknown' };

const remindVerbs = /\b(remind|reminder|gurtu|gurthu|gnapakam|alert|wake me|set a reminder|remind me)\b/i;
const taskVerbs = /\b(task|todo|to-do|add task|pani|panulu|create task|note down)\b/i;
const memoryVerbs = /\b(remember|gurtu pettuko|remember that|note that|save that|memorize|gurtu pettu)\b/i;

function stripCommandWords(s: string): string {
  return s
    .replace(remindVerbs, '')
    .replace(/\b(remind me to|remind me|please|dayachesi|ani|cheyyi|cheyyali|cheyali|pettu|pettali|to|that|set|a|an|the|me|my|i|naku|nenu)\b/gi, ' ')
    .replace(/\b(today|tomorrow|repu|ivala|ivaala|morning|evening|night|afternoon|noon|udayam|sayantram|ratri|ki|at|on|by)\b/gi, ' ')
    .replace(/\b(\d{1,2})(:\d{2})?\s*(am|pm)?\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classify(raw: string, now = new Date()): Intent {
  const text = raw.trim();
  const low = text.toLowerCase();
  if (!text) return { type: 'unknown' };

  // short confirmations
  if (/^(yes|yeah|yep|sure|ok|okay|correct|save|avunu|sare|haa|ha|confirm|yes please)\b/.test(low))
    return { type: 'affirm' };
  if (/^(no|nope|cancel|dont|don't|vaddu|kaadu|stop)\b/.test(low)) return { type: 'deny' };

  if (/\b(thank|thanks|thank you|dhanyavadalu|thanq)\b/.test(low)) return { type: 'thanks' };
  if (/\b(hi|hello|hey|namaste|namaskaram|good morning|good evening|ela unnav|em chestunnav)\b/.test(low) && low.split(/\s+/).length <= 4)
    return { type: 'greeting' };
  if (/\b(help|what can you do|how to use|guide|support)\b/.test(low)) return { type: 'help' };

  if (/\b(pending tasks|my tasks|list tasks|show tasks|panulu|what are my tasks|task lu)\b/.test(low))
    return { type: 'list_tasks' };
  if (/\b(my reminders|list reminders|show reminders|upcoming reminders|reminders unnaya)\b/.test(low))
    return { type: 'list_reminders' };
  if (/\b(plan my day|daily plan|plan the day|day plan|schedule my day|roju plan)\b/.test(low))
    return { type: 'plan_day' };

  // memory
  if (memoryVerbs.test(low)) {
    const mem = text.replace(memoryVerbs, '').replace(/\b(that|ani|please)\b/gi, '').trim();
    return { type: 'memory', action: { kind: 'memory', text: mem || text } };
  }

  // reminder
  if (remindVerbs.test(low)) {
    const tp = parseDateTime(text, now);
    const body = stripCommandWords(text) || text;
    const recurring: Reminder['recurring'] = /\bevery day|daily|roju\b/.test(low)
      ? 'daily'
      : /\bevery week|weekly\b/.test(low)
      ? 'weekly'
      : /\bevery month|monthly\b/.test(low)
      ? 'monthly'
      : 'none';
    return {
      type: 'reminder',
      action: { kind: 'reminder', text: capitalize(body), time: tp.time, recurring },
      needsTime: !tp.timeMentioned,
    };
  }

  // task
  if (taskVerbs.test(low)) {
    const tp = parseDateTime(text, now);
    const title = text.replace(taskVerbs, '').replace(/\b(add|create|note down|ani|please|to)\b/gi, '').trim();
    const priority: Priority = /\b(urgent|important|high priority|asap|immediately)\b/.test(low)
      ? 'high'
      : /\b(low priority|whenever|sometime)\b/.test(low)
      ? 'low'
      : 'medium';
    return { type: 'task', action: { kind: 'task', title: capitalize(title || text), due: tp.time, priority } };
  }

  // smalltalk / knowledge
  const st = smalltalk(low);
  if (st) return { type: 'smalltalk', answer: st };

  return { type: 'unknown' };
}

function smalltalk(low: string): string | null {
  if (/\b(what('| i)?s the time|time enta|what time)\b/.test(low))
    return `It is ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} right now.`;
  if (/\b(what('| i)?s the date|today('| i)?s date|date enti)\b/.test(low))
    return `Today is ${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`;
  if (/\b(who are you|what are you|nee peru|your name)\b/.test(low))
    return "I'm VOXERA, your voice-first personal AI companion. I can set reminders, manage tasks, remember things for you, and plan your day in Telugu, English, or a mix of both.";
  if (/\b(how are you|ela unnav|em chestunnav)\b/.test(low))
    return "I'm doing great and ready to help! What would you like to get done today?";
  return null;
}

export function capitalize(s: string): string {
  s = s.trim();
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
