import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppNotification,
  Conversation,
  Memory,
  Msg,
  Reminder,
  Task,
  TaskStatus,
  User,
} from './types';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

type State = {
  ready: boolean;
  user: User | null;
  tasks: Task[];
  reminders: Reminder[];
  memories: Memory[];
  conversations: Conversation[];
  notifications: AppNotification[];
};

type Ctx = State & {
  register: (u: Omit<User, 'createdAt'>) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
  // tasks
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'status'> & { status?: TaskStatus }) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  // reminders
  addReminder: (r: Omit<Reminder, 'id' | 'createdAt' | 'completed' | 'delivered'>) => Reminder;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  // memory
  addMemory: (m: Omit<Memory, 'id' | 'createdAt'>) => Memory;
  updateMemory: (id: string, patch: Partial<Memory>) => void;
  deleteMemory: (id: string) => void;
  // conversations
  createConversation: (title?: string) => Conversation;
  addMessage: (convId: string, msg: Omit<Msg, 'id' | 'ts'>) => Msg;
  updateConversation: (id: string, patch: Partial<Conversation>) => void;
  deleteConversation: (id: string) => void;
  // notifications
  pushNotification: (n: Omit<AppNotification, 'id' | 'ts' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
};

const StoreContext = createContext<Ctx>({} as Ctx);

const KEY = (email: string, k: string) => `voxera.${email}.${k}`;

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<State>({
    ready: false,
    user: null,
    tasks: [],
    reminders: [],
    memories: [],
    conversations: [],
    notifications: [],
  });
  const emailRef = useRef<string | null>(null);

  // load session
  useEffect(() => {
    (async () => {
      const email = await AsyncStorage.getItem('voxera.session');
      if (email) {
        await loadUser(email);
      } else {
        setState((s) => ({ ...s, ready: true }));
      }
    })();
  }, []);

  const persist = useCallback((email: string, partial: Partial<State>) => {
    if (partial.tasks) AsyncStorage.setItem(KEY(email, 'tasks'), JSON.stringify(partial.tasks));
    if (partial.reminders) AsyncStorage.setItem(KEY(email, 'reminders'), JSON.stringify(partial.reminders));
    if (partial.memories) AsyncStorage.setItem(KEY(email, 'memories'), JSON.stringify(partial.memories));
    if (partial.conversations) AsyncStorage.setItem(KEY(email, 'conversations'), JSON.stringify(partial.conversations));
    if (partial.notifications) AsyncStorage.setItem(KEY(email, 'notifications'), JSON.stringify(partial.notifications));
  }, []);

  const loadUser = async (email: string) => {
    emailRef.current = email;
    const rawUser = await AsyncStorage.getItem(`voxera.user.${email}`);
    if (!rawUser) {
      setState((s) => ({ ...s, ready: true }));
      return;
    }
    const user: User = JSON.parse(rawUser);
    const get = async (k: string) => {
      const v = await AsyncStorage.getItem(KEY(email, k));
      return v ? JSON.parse(v) : [];
    };
    const [tasks, reminders, memories, conversations, notifications] = await Promise.all([
      get('tasks'),
      get('reminders'),
      get('memories'),
      get('conversations'),
      get('notifications'),
    ]);
    setState({ ready: true, user, tasks, reminders, memories, conversations, notifications });
  };

  const register: Ctx['register'] = async (u) => {
    const existing = await AsyncStorage.getItem(`voxera.user.${u.email}`);
    if (existing) return { ok: false, error: 'An account with this email already exists.' };
    const user: User = { ...u, createdAt: Date.now() };
    await AsyncStorage.setItem(`voxera.user.${u.email}`, JSON.stringify(user));
    await AsyncStorage.setItem('voxera.session', u.email);
    emailRef.current = u.email;
    const welcome: Memory[] = [];
    setState({ ready: true, user, tasks: [], reminders: [], memories: welcome, conversations: [], notifications: [] });
    return { ok: true };
  };

  const login: Ctx['login'] = async (email, password) => {
    const raw = await AsyncStorage.getItem(`voxera.user.${email}`);
    if (!raw) return { ok: false, error: 'No account found for this email.' };
    const user: User = JSON.parse(raw);
    if (user.password !== password) return { ok: false, error: 'Incorrect password.' };
    await AsyncStorage.setItem('voxera.session', email);
    await loadUser(email);
    return { ok: true };
  };

  const logout = () => {
    AsyncStorage.removeItem('voxera.session');
    emailRef.current = null;
    setState({ ready: true, user: null, tasks: [], reminders: [], memories: [], conversations: [], notifications: [] });
  };

  const updateUser: Ctx['updateUser'] = (patch) => {
    setState((s) => {
      if (!s.user) return s;
      const user = { ...s.user, ...patch };
      AsyncStorage.setItem(`voxera.user.${user.email}`, JSON.stringify(user));
      return { ...s, user };
    });
  };

  const mutate = (updater: (s: State) => Partial<State>) => {
    setState((s) => {
      const partial = updater(s);
      if (emailRef.current) persist(emailRef.current, partial);
      return { ...s, ...partial };
    });
  };

  // Tasks
  const addTask: Ctx['addTask'] = (t) => {
    const task: Task = {
      id: uid(),
      createdAt: Date.now(),
      status: t.status || 'pending',
      title: t.title,
      description: t.description,
      due: t.due,
      priority: t.priority,
      linkedReminderId: t.linkedReminderId ?? null,
    };
    mutate((s) => ({ tasks: [task, ...s.tasks] }));
    return task;
  };
  const updateTask: Ctx['updateTask'] = (id, patch) =>
    mutate((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  const deleteTask: Ctx['deleteTask'] = (id) => mutate((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));

  // Reminders
  const addReminder: Ctx['addReminder'] = (r) => {
    const rem: Reminder = { id: uid(), createdAt: Date.now(), completed: false, delivered: false, ...r };
    mutate((s) => ({ reminders: [rem, ...s.reminders] }));
    return rem;
  };
  const updateReminder: Ctx['updateReminder'] = (id, patch) =>
    mutate((s) => ({ reminders: s.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const deleteReminder: Ctx['deleteReminder'] = (id) =>
    mutate((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));

  // Memory
  const addMemory: Ctx['addMemory'] = (m) => {
    const mem: Memory = { id: uid(), createdAt: Date.now(), ...m };
    mutate((s) => ({ memories: [mem, ...s.memories] }));
    return mem;
  };
  const updateMemory: Ctx['updateMemory'] = (id, patch) =>
    mutate((s) => ({ memories: s.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const deleteMemory: Ctx['deleteMemory'] = (id) =>
    mutate((s) => ({ memories: s.memories.filter((m) => m.id !== id) }));

  // Conversations
  const createConversation: Ctx['createConversation'] = (title) => {
    const conv: Conversation = {
      id: uid(),
      title: title || 'New conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    mutate((s) => ({ conversations: [conv, ...s.conversations] }));
    return conv;
  };
  const addMessage: Ctx['addMessage'] = (convId, msg) => {
    const m: Msg = { id: uid(), ts: Date.now(), ...msg };
    mutate((s) => ({
      conversations: s.conversations.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: [...c.messages, m],
              updatedAt: Date.now(),
              title:
                c.messages.length === 0 && msg.role === 'user'
                  ? msg.text.slice(0, 40)
                  : c.title,
            }
          : c
      ),
    }));
    return m;
  };
  const updateConversation: Ctx['updateConversation'] = (id, patch) =>
    mutate((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const deleteConversation: Ctx['deleteConversation'] = (id) =>
    mutate((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) }));

  // Notifications
  const pushNotification: Ctx['pushNotification'] = (n) =>
    mutate((s) => ({ notifications: [{ id: uid(), ts: Date.now(), read: false, ...n }, ...s.notifications].slice(0, 50) }));
  const markNotificationRead: Ctx['markNotificationRead'] = (id) =>
    mutate((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  const clearNotifications: Ctx['clearNotifications'] = () => mutate(() => ({ notifications: [] }));

  return (
    <StoreContext.Provider
      value={{
        ...state,
        register,
        login,
        logout,
        updateUser,
        addTask,
        updateTask,
        deleteTask,
        addReminder,
        updateReminder,
        deleteReminder,
        addMemory,
        updateMemory,
        deleteMemory,
        createConversation,
        addMessage,
        updateConversation,
        deleteConversation,
        pushNotification,
        markNotificationRead,
        clearNotifications,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
