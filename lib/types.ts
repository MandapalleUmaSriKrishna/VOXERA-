export type ID = string;

export type User = {
  name: string;
  email: string;
  password: string;
  createdAt: number;
  language: Lang;
};

export type Lang = 'en' | 'te' | 'mix';

export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

export type Task = {
  id: ID;
  title: string;
  description: string;
  due: number | null;
  priority: Priority;
  status: TaskStatus;
  createdAt: number;
  linkedReminderId?: ID | null;
};

export type Reminder = {
  id: ID;
  text: string;
  time: number; // epoch ms
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  completed: boolean;
  snoozedFrom?: number | null;
  createdAt: number;
  delivered: boolean;
};

export type Memory = {
  id: ID;
  text: string;
  source: 'voice' | 'text' | 'manual';
  enabled: boolean;
  consent: boolean;
  createdAt: number;
};

export type Msg = {
  id: ID;
  role: 'user' | 'assistant';
  text: string;
  mode: 'voice' | 'text';
  ts: number;
  pending?: PendingAction | null;
};

export type PendingAction =
  | { kind: 'reminder'; text: string; time: number | null; recurring: Reminder['recurring'] }
  | { kind: 'task'; title: string; due: number | null; priority: Priority }
  | { kind: 'memory'; text: string };

export type Conversation = {
  id: ID;
  title: string;
  messages: Msg[];
  createdAt: number;
  updatedAt: number;
};

export type AppNotification = {
  id: ID;
  title: string;
  body: string;
  ts: number;
  read: boolean;
  type: 'reminder' | 'task' | 'system';
};
