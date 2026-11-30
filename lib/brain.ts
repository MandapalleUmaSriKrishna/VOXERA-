import { classify, formatWhen, detectLang } from './nlp';
import { Memory, PendingAction } from './types';

export type Turn = {
  reply: string;
  pending?: PendingAction | null;
};

// Produces an assistant reply for a user utterance.
// pendingContext = any action awaiting confirmation from a previous turn.
export function respond(
  text: string,
  opts: {
    name: string;
    tasks: { title: string; status: string }[];
    reminders: { text: string; time: number; completed: boolean }[];
    memories: Memory[];
  }
): Turn {
  const intent = classify(text);
  const name = opts.name || 'there';

  switch (intent.type) {
    case 'greeting':
      return { reply: `Hello ${name}! How can I help you today? You can ask me to set a reminder, add a task, or plan your day.` };
    case 'thanks':
      return { reply: "You're most welcome! I'm always here when you need me." };
    case 'help':
      return {
        reply:
          'Here are a few things you can say:\n• "Remind me to call mom tomorrow at 6pm"\n• "Repu morning 9 ki assignment complete cheyyali ani remind cheyyi"\n• "Add task finish report, high priority"\n• "Remember that my blood group is O+"\n• "What are my pending tasks?"\n• "Plan my day"',
      };
    case 'smalltalk':
      return { reply: intent.answer };

    case 'list_tasks': {
      const pending = opts.tasks.filter((t) => t.status !== 'completed');
      if (pending.length === 0) return { reply: 'You have no pending tasks right now. Nicely done! 🎉' };
      const list = pending.slice(0, 6).map((t, i) => `${i + 1}. ${t.title}`).join('\n');
      return { reply: `You have ${pending.length} pending task${pending.length > 1 ? 's' : ''}:\n${list}` };
    }
    case 'list_reminders': {
      const up = opts.reminders.filter((r) => !r.completed && r.time >= Date.now()).sort((a, b) => a.time - b.time);
      if (up.length === 0) return { reply: 'You have no upcoming reminders. Want me to create one?' };
      const list = up.slice(0, 6).map((r, i) => `${i + 1}. ${r.text} — ${formatWhen(r.time)}`).join('\n');
      return { reply: `You have ${up.length} upcoming reminder${up.length > 1 ? 's' : ''}:\n${list}` };
    }
    case 'plan_day': {
      const pendingT = opts.tasks.filter((t) => t.status !== 'completed');
      const todayR = opts.reminders.filter(
        (r) => !r.completed && new Date(r.time).toDateString() === new Date().toDateString()
      );
      let reply = `Here's your plan for today, ${name}:`;
      if (todayR.length) reply += `\n\n⏰ ${todayR.length} reminder${todayR.length > 1 ? 's' : ''} today:\n` + todayR.map((r) => `• ${r.text} (${formatWhen(r.time)})`).join('\n');
      if (pendingT.length) reply += `\n\n✅ ${pendingT.length} task${pendingT.length > 1 ? 's' : ''} to tackle:\n` + pendingT.slice(0, 5).map((t) => `• ${t.title}`).join('\n');
      if (!todayR.length && !pendingT.length) reply += '\n\nYour day is wide open. Shall I help you add something?';
      return { reply };
    }

    case 'reminder': {
      const a = intent.action;
      if (!a.time) {
        return {
          reply: `Sure — I'll remind you to "${a.text}". What date and time should I set it for?`,
          pending: a,
        };
      }
      if (intent.needsTime) {
        return {
          reply: `Got it — "${a.text}". I estimated ${formatWhen(a.time)}, but the exact time wasn't clear. Should I use this time? You can also tell me a specific time.`,
          pending: a,
        };
      }
      return {
        reply: `${formatWhen(a.time)}, I will remind you to "${a.text}". Shall I save it?`,
        pending: a,
      };
    }
    case 'task': {
      const a = intent.action;
      const when = a.due ? ` due ${formatWhen(a.due)}` : '';
      return {
        reply: `I'll add a ${a.priority}-priority task: "${a.title}"${when}. Shall I save it?`,
        pending: a,
      };
    }
    case 'memory': {
      const a = intent.action;
      return {
        reply: `I can remember that: "${a.text}". This will be saved to your long-term memory with your consent. Shall I save it?`,
        pending: a,
      };
    }

    default: {
      // Try to use memory for context
      const relevant = opts.memories.find((m) => m.enabled && text.toLowerCase().split(/\s+/).some((w) => w.length > 3 && m.text.toLowerCase().includes(w)));
      if (relevant) return { reply: `Based on what you asked me to remember: "${relevant.text}".` };
      return {
        reply:
          "I'm not fully sure what you meant. I can set reminders, manage tasks, remember things, and plan your day. Try saying something like \"Remind me to pay the bill tomorrow at 10am\".",
      };
    }
  }
}

export { detectLang };
