const { getEntriesInRange } = require('./storageService');

function getWeekRange() {
  const now = new Date();
  const day = now.getDay() || 7;
  const mon = new Date(now);
  mon.setDate(now.getDate() - day + 1);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    from: mon.toISOString().slice(0, 10),
    to: sun.toISOString().slice(0, 10),
  };
}

function getMonthRange() {
  const now = new Date();
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const to = last.toISOString().slice(0, 10);
  return { from, to };
}

function buildReport(entries) {
  const totalTasks = entries.reduce((acc, e) => acc + (e.tasks?.length || 0), 0);
  const allLearnings = entries.filter((e) => e.learned).map((e) => ({ date: e.date, text: e.learned }));
  const allBlockers = entries.filter((e) => e.blocked).map((e) => ({ date: e.date, text: e.blocked }));
  return {
    period: { from: entries[0]?.date || '-', to: entries[entries.length - 1]?.date || '-' },
    totalDays: entries.length,
    totalTasks,
    learnings: allLearnings,
    blockers: allBlockers,
    entries,
  };
}

async function generateWeeklyReport() {
  const { from, to } = getWeekRange();
  const entries = await getEntriesInRange(from, to);
  return buildReport(entries);
}

async function generateMonthlyReport() {
  const { from, to } = getMonthRange();
  const entries = await getEntriesInRange(from, to);
  return buildReport(entries);
}

module.exports = { generateWeeklyReport, generateMonthlyReport };
