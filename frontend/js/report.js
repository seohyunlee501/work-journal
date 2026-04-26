const API = '/api';

let currentTab = 'weekly';

async function loadReport(type) {
  const res = await fetch(`${API}/report/${type}`);
  const data = await res.json();

  document.getElementById('report-summary').innerHTML = `
    <div class="stat"><div class="num">${data.totalDays}</div><div class="label">작성일</div></div>
    <div class="stat"><div class="num">${data.totalTasks}</div><div class="label">완료 태스크</div></div>
    <div class="stat"><div class="num">${data.learnings.length}</div><div class="label">배운 점</div></div>
    <div class="stat"><div class="num">${data.blockers.length}</div><div class="label">막힌 점</div></div>
  `;

  document.getElementById('report-learnings').innerHTML =
    data.learnings.length
      ? data.learnings.map((l) => `<li><div class="entry-date">${l.date}</div>${l.text}</li>`).join('')
      : '<li style="color:#aaa">기록 없음</li>';

  document.getElementById('report-blockers').innerHTML =
    data.blockers.length
      ? data.blockers.map((b) => `<li><div class="entry-date">${b.date}</div>${b.text}</li>`).join('')
      : '<li style="color:#aaa">기록 없음</li>';
}

document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    loadReport(currentTab);
  });
});

loadReport('weekly');
