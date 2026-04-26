const API = '/api';
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

let current = new Date();
let journalDates = new Set();

async function init() {
  const dates = await fetch(`${API}/journal/dates`).then((r) => r.json());
  journalDates = new Set(dates);
  renderCalendar();
}

function renderCalendar() {
  const year = current.getFullYear();
  const month = current.getMonth();

  document.getElementById('cal-title').textContent =
    `${year}년 ${month + 1}월`;

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  DAYS.forEach((d) => {
    const el = document.createElement('div');
    el.className = 'cal-day-name';
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < firstDay; i++) {
    grid.appendChild(document.createElement('div'));
  }

  for (let d = 1; d <= lastDate; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const el = document.createElement('div');
    el.className = 'cal-day';
    el.textContent = d;

    if (dateStr === today) el.classList.add('today');
    if (journalDates.has(dateStr)) el.classList.add('has-entry');

    el.addEventListener('click', () => loadEntry(dateStr));
    grid.appendChild(el);
  }
}

async function loadEntry(dateStr) {
  const res = await fetch(`${API}/journal/${dateStr}`);
  if (!res.ok) {
    document.getElementById('entry-panel').hidden = true;
    return;
  }
  const entry = await res.json();
  const panel = document.getElementById('entry-panel');

  document.getElementById('entry-date').textContent = dateStr;
  document.getElementById('entry-edit-link').href =
    dateStr === new Date().toISOString().slice(0, 10) ? 'index.html' : '#';

  const tasks = entry.tasks || [];
  document.getElementById('entry-tasks').innerHTML = tasks.length
    ? tasks.map((t) => `<li>${typeof t === 'string' ? t : t.name}</li>`).join('')
    : '<li style="color:#aaa">없음</li>';

  document.getElementById('entry-learned').textContent = entry.learned || '없음';
  document.getElementById('entry-blocked').textContent = entry.blocked || '없음';
  document.getElementById('entry-tomorrow').textContent = entry.tomorrow || '없음';

  panel.hidden = false;
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.getElementById('btn-prev').addEventListener('click', () => {
  current.setMonth(current.getMonth() - 1);
  renderCalendar();
});

document.getElementById('btn-next').addEventListener('click', () => {
  current.setMonth(current.getMonth() + 1);
  renderCalendar();
});

init();
