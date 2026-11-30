import { useCallback, useState } from 'react';
import { useStore } from './store';
import { respond } from './brain';
import { classify, parseDateTime, formatWhen } from './nlp';
import { Conversation, Msg, PendingAction } from './types';

export function useConversation(conv: Conversation | undefined) {
  const store = useStore();
  const [processing, setProcessing] = useState(false);

  const lastPending = (messages: Msg[]): PendingAction | null => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === 'assistant' && m.pending) return m.pending;
      if (m.role === 'user') continue;
    }
    return null;
  };

  const execute = useCallback(
    (action: PendingAction): string => {
      if (action.kind === 'reminder') {
        if (!action.time) return 'need_time';
        store.addReminder({ text: action.text, time: action.time, recurring: action.recurring });
        store.pushNotification({ type: 'reminder', title: 'Reminder scheduled', body: `${action.text} — ${formatWhen(action.time)}` });
        return `Done! Your reminder "${action.text}" is scheduled for ${formatWhen(action.time)}. I'll notify you then.`;
      }
      if (action.kind === 'task') {
        const t = store.addTask({ title: action.title, description: '', due: action.due, priority: action.priority });
        if (action.due) {
          const r = store.addReminder({ text: `Task due: ${action.title}`, time: action.due, recurring: 'none' });
          store.updateTask(t.id, { linkedReminderId: r.id });
        }
        store.pushNotification({ type: 'task', title: 'Task added', body: action.title });
        return `Added to your tasks: "${action.title}"${action.due ? ` (due ${formatWhen(action.due)})` : ''}.`;
      }
      // memory
      store.addMemory({ text: action.text, source: 'voice', enabled: true, consent: true });
      store.pushNotification({ type: 'system', title: 'Memory saved', body: action.text });
      return `Saved to your memory: "${action.text}". You can manage it anytime in the Memory section.`;
    },
    [store]
  );

  const send = useCallback(
    async (text: string, mode: 'voice' | 'text'): Promise<{ reply: string }> => {
      if (!conv) return { reply: '' };
      setProcessing(true);
      store.addMessage(conv.id, { role: 'user', text, mode, pending: null });

      // small delay to feel natural
      await new Promise((r) => setTimeout(r, 420));

      const pending = lastPending(conv.messages);
      const intent = classify(text);
      let reply = '';
      let newPending: PendingAction | null = null;

      if (pending && intent.type === 'affirm') {
        const result = execute(pending);
        if (result === 'need_time') {
          reply = 'I still need a date and time for this reminder. When should I set it?';
          newPending = pending;
        } else {
          reply = result;
        }
      } else if (pending && intent.type === 'deny') {
        reply = "No problem — I've cancelled that. Is there anything else I can help with?";
      } else if (pending && pending.kind === 'reminder' && !hasFullTime(pending)) {
        const tp = parseDateTime(text);
        if (tp.time && tp.timeMentioned) {
          newPending = { ...pending, time: tp.time };
          reply = `Got it — ${formatWhen(tp.time)}, I'll remind you to "${pending.text}". Shall I save it?`;
        } else {
          const turn = respond(text, snapshot());
          reply = turn.reply;
          newPending = turn.pending ?? null;
        }
      } else {
        const turn = respond(text, snapshot());
        reply = turn.reply;
        newPending = turn.pending ?? null;
      }

      store.addMessage(conv.id, { role: 'assistant', text: reply, mode, pending: newPending });
      setProcessing(false);
      return { reply };
    },
    [conv, store, execute]
  );

  const snapshot = () => ({
    name: store.user?.name || 'there',
    tasks: store.tasks.map((t) => ({ title: t.title, status: t.status })),
    reminders: store.reminders.map((r) => ({ text: r.text, time: r.time, completed: r.completed })),
    memories: store.memories,
  });

  return { send, processing };
}

function hasFullTime(p: PendingAction): boolean {
  return p.kind === 'reminder' ? !!p.time : true;
}
