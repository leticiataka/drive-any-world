// Goals the page checks by itself. Progress stays in this browser only.
import { missions } from './text.js';
import { byId } from './theme.js';

const KEY = 'drive-any-world-missions';

export function createMissions({ onReset }) {
  let done = load();
  let timer = 0;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return []; // private mode or blocked storage: play without saving
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {}
  }
  function render() {
    const all = missions();
    byId('reset-missions').hidden = !done.length;
    byId('score').textContent = `${all.filter((m) => done.includes(m.id)).length} of ${all.length}`;
    byId('mission-list').innerHTML = all.map((m) =>
      done.includes(m.id)
        ? `<li class="done"><b>${m.goal}</b><p>Done</p><small>${m.why}</small></li>`
        : `<li><b>${m.goal}</b><details><summary>Hint</summary>${m.hint}</details></li>`,
    ).join('');
  }
  function complete(id) {
    if (done.includes(id)) return;
    done.push(id);
    save();
    render();
    const toast = byId('toast');
    toast.textContent = `Mission complete: ${missions().find((m) => m.id === id).goal}`;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('on'), 4200);
  }
  byId('reset-missions').addEventListener('click', () => {
    done = [];
    save();
    render();
    onReset();
  });
  render();
  return { complete, render };
}
