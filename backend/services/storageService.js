const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function saveEntry({ tasks, undone, learned, blocked, tomorrow }) {
  const date = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('journals')
    .upsert(
      { date, tasks, undone, learned, blocked, tomorrow },
      { onConflict: 'date' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function getEntryByDate(date) {
  const { data, error } = await supabase
    .from('journals')
    .select('*')
    .eq('date', date)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

async function getEntriesInRange(from, to) {
  const { data, error } = await supabase
    .from('journals')
    .select('*')
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: true });
  if (error) throw error;
  return data;
}

async function getAllDates() {
  const { data, error } = await supabase
    .from('journals')
    .select('date')
    .order('date', { ascending: false });
  if (error) throw error;
  return data.map((r) => r.date);
}

module.exports = { saveEntry, getEntryByDate, getEntriesInRange, getAllDates };
