import { useSyncExternalStore } from 'react';
import { Account } from './sk-konto.js';
import { getCourse } from '../data/course.js';
import { LANG_ORDER } from '../lib/lang.js';
import { KEY } from '../lib/storage.js';

const readGuest = () => JSON.parse(localStorage.getItem(KEY) || '{}');

/** Najwyższy wynik zadania: testy i wymagania dotyczące kodu. */
export const maxScore = (task) => task.tests.length + (task.checks || []).length;

export const account = new Account({
  tool: 'code-lab',
  portal: import.meta.env.VITE_SK_PORTAL || undefined,
  guest: {
    read: () => {
      const done = readGuest().done ?? {};
      return LANG_ORDER.flatMap((id) => getCourse(id).ALL_TASKS)
        .filter((t) => done[t.id])
        .map((t) => ({ task: t.id, status: 'completed', score: maxScore(t), maxScore: maxScore(t) }));
    },
    // Znikają zaliczenia; kod zapisany bez konta zostaje
    clear: () => localStorage.setItem(KEY, JSON.stringify({ ...readGuest(), done: {} })),
  },
});

const subscribe = (fn) => account.subscribe(fn);
export const useAccount = () => useSyncExternalStore(subscribe, () => account.state);
