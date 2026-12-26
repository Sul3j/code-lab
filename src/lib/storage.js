// Zapis postępu ucznia w localStorage przeglądarki.
// scope: prefiks kluczy zalogowanego ucznia (account.scope); gość ma pusty, czyli klucz taki jak zawsze.
import { account } from '../konto/index.js';

export const KEY = 'cpp-school-lab:v1';

export function loadState(scope = '') {
  try {
    const raw = localStorage.getItem(scope + KEY);
    if (!raw) return {};
    const s = JSON.parse(raw);
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}

let timer = null;
export function saveState(scope, state) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (account.scope !== scope) return; // konto się zmieniło: nie zapisujemy pod kluczem poprzedniej osoby
    try {
      localStorage.setItem(scope + KEY, JSON.stringify(state));
    } catch {
      /* brak dostępu do localStorage – postęp nie zostanie zapamiętany */
    }
  }, 300);
}
