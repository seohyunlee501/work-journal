const API = '/api';

const today = new Date().toISOString().slice(0, 10);
document.getElementById('today-date').textContent = today;

// 오늘 저장된 일지 불러오기
let fetchedTasks = [];
let fetchedUndone = [];

(async () => {
  try {
    const res = await fetch(`${API}/journal/${today}`);
    if (res.ok) {
      const entry = await res.json();
      if (entry.learned) document.getElementById('learned').value = entry.learned;
      if (entry.blocked) document.getElementById('blocked').value = entry.blocked;
      if (entry.tomorrow) document.getElementById('tomorrow').value = entry.tomorrow;
      if (entry.tasks?.length) renderTasks(entry.tasks);
      if (entry.undone?.length) renderUndone(entry.undone);
      fetchedTasks = entry.tasks || [];
      fetchedUndone = entry.undone || [];
    }
  } catch (_) {}
})();

document.getElementById('btn-fetch').addEventListener('click', async () => {
  const btn = document.getElementById('btn-fetch');
  btn.disabled = true;
  btn.textContent = '불러오는 중...';

  try {
    const res = await fetch(`${API}/asana/today`);
    const { tasks, undone } = await res.json();
    fetchedTasks = tasks;
    fetchedUndone = undone || [];
    renderTasks(tasks);
    renderUndone(fetchedUndone);
  } catch (err) {
    alert('Asana 태스크를 불러오지 못했습니다.\n.env 파일의 토큰을 확인해주세요.');
  } finally {
    btn.disabled = false;
    btn.textContent = '불러오기';
  }
});

function renderTasks(tasks) {
  const list = document.getElementById('task-list');
  if (!tasks.length) {
    list.innerHTML = '<li class="placeholder">오늘 완료한 태스크가 없습니다.</li>';
    return;
  }
  list.innerHTML = tasks.map((t, i) => {
    const name = typeof t === 'string' ? t : t.name;
    const done = t.done ?? true;
    return `<li class="task-item ${done ? 'done' : ''}" data-index="${i}">
      <span class="task-check">${done ? '✓' : ''}</span>
      <span class="task-name">${name}</span>
    </li>`;
  }).join('');

  list.querySelectorAll('.task-item').forEach((el) => {
    el.addEventListener('click', () => {
      const i = Number(el.dataset.index);
      fetchedTasks[i] = { ...fetchedTasks[i], done: !fetchedTasks[i].done };
      renderTasks(fetchedTasks);
    });
  });
}


function renderUndone(tasks) {
  const header = document.getElementById('undone-header');
  const list = document.getElementById('undone-list');
  if (!tasks.length) {
    header.hidden = true;
    list.hidden = true;
    return;
  }
  header.hidden = false;
  list.hidden = false;
  list.innerHTML = tasks.map((t) =>
    `<li class="task-item undone-item">
      <span class="task-check undone-check">✕</span>
      <span class="task-name">${t.name}</span>
    </li>`
  ).join('');
}

document.getElementById('journal-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    tasks: fetchedTasks,
    undone: fetchedUndone,
    learned: document.getElementById('learned').value,
    blocked: document.getElementById('blocked').value,
    tomorrow: document.getElementById('tomorrow').value,
  };

  try {
    const res = await fetch(`${API}/journal/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const status = document.getElementById('save-status');
      status.textContent = '저장 완료!';
      setTimeout(() => (status.textContent = ''), 3000);
    }
  } catch (err) {
    alert('저장 중 오류가 발생했습니다.');
  }
});
