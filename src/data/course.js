// Kursy dla trzech języków: C++, C# i Python.
// Każdy kurs ma te same części (podstawy + programowanie obiektowe) i ten sam kształt modułów.
import { MODULES as CPP_MODULES, PARTS as CPP_PARTS } from './modules.js';
import { cs1 } from './cs/course-cs-1.js';
import { cs2 } from './cs/course-cs-2.js';
import { csOop } from './cs/course-cs-oop.js';
import { py1 } from './py/course-py-1.js';
import { py2 } from './py/course-py-2.js';
import { pyOop } from './py/course-py-oop.js';
import { EX_CS_1 } from './cs/exercises-cs-1.js';
import { EX_CS_2 } from './cs/exercises-cs-2.js';
import { EX_PY_1 } from './py/exercises-py-1.js';
import { EX_PY_2 } from './py/exercises-py-2.js';

// Kolejność tematów zgodna z kursami na szybkie-kursiki.pl (C++: course 8, C#: course 9, Python: course 3 + 13).
// Identyfikatory tematów i zadań się nie zmieniają, więc zapisane postępy zostają.
const ORDER = {
  cpp: ['k01', 'k02', 'k03', 'k15', 'k17', 'k18', 'k16', 'k07', 'k10', 'k11', 'k12', 'k20', 'k19', 'k21', 'k04', 'k13', 'k14',
    'k05', 'k08', 'k06', 'k09', 'k22', 'o01', 'o02', 'o03', 'o04', 'o05', 'o06', 'k23', 'o08', 'o09'],
  csharp: ['cs01', 'cs02', 'cs03', 'cs22', 'cs21', 'cs15', 'cs17', 'cs16', 'cs19', 'cs07', 'cs08', 'cs10', 'cs09', 'cs18', 'cs12', 'cs20',
    'cs11', 'cs13', 'cs04', 'cs14', 'cs05', 'cs06', 'cs23', 'cs24', 'cs25', 'cs26', 'cs27', 'cs28', 'cs29', 'cs30', 'cs31'],
  python: ['py01', 'py02', 'py03', 'py22', 'py19', 'py11', 'py12', 'py20', 'py07', 'py08', 'py09', 'py10', 'py14', 'py13', 'py15', 'py17',
    'py18', 'py16', 'py21', 'py05', 'py06', 'py04', 'py23', 'py24', 'py25', 'py26', 'py27', 'py28', 'py29', 'py30', 'py31'],
};

function ordered(modules, order) {
  const byId = new Map(modules.map((m) => [m.id, m]));
  const out = order.map((id) => byId.get(id)).filter(Boolean);
  return [...out, ...modules.filter((m) => !order.includes(m.id))];
}

function build(parts, modules, extra = {}) {
  const MODULES = modules.map((m, i) => ({ part: 'basics', ...m, number: i + 1, tasks: [...m.tasks, ...(extra[m.id] || [])] }));
  const ALL_TASKS = MODULES.flatMap((m) => m.tasks.map((t) => ({ ...t, moduleId: m.id })));
  const findTask = (id) => {
    for (const m of MODULES) {
      const t = m.tasks.find((x) => x.id === id);
      if (t) return { module: m, task: t };
    }
    return null;
  };
  const findModule = (id) => MODULES.find((m) => m.id === id) || null;
  return { PARTS: parts, MODULES, ALL_TASKS, findTask, findModule };
}

const COURSES = {
  cpp: build(CPP_PARTS, ordered(CPP_MODULES, ORDER.cpp)),
  csharp: build([
    { id: 'basics', title: 'Część I – Podstawy C#' },
    { id: 'oop', title: 'Część II – Programowanie obiektowe' },
  ], ordered([...cs1, ...cs2, ...csOop], ORDER.csharp), { ...EX_CS_1, ...EX_CS_2 }),
  python: build([
    { id: 'basics', title: 'Część I – Podstawy Pythona' },
    { id: 'oop', title: 'Część II – Programowanie obiektowe' },
  ], ordered([...py1, ...py2, ...pyOop], ORDER.python), { ...EX_PY_1, ...EX_PY_2 }),
};

export function getCourse(lang) {
  return COURSES[lang] || COURSES.cpp;
}
