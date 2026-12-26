// Lista zadań do panelu szybkie-kursiki. Po zmianie zadań (id zadań nie zmieniamy):
// node scripts/lista-zadan.mjs > ~/szybkie-kursiki/students/catalog/code-lab.json
import { getCourse } from '../src/data/course.js';

const NAMES = { cpp: 'C++', csharp: 'C#', python: 'Python' };
console.log(JSON.stringify(Object.fromEntries(Object.entries(NAMES).flatMap(([lang, name]) =>
  getCourse(lang).MODULES.flatMap((m) => m.tasks.map((t) => [t.id, `${name} ${m.number}. ${m.title}: ${t.title}`])))), null, 1));
