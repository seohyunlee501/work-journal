const axios = require('axios');

const BASE_URL = 'https://app.asana.com/api/1.0';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.ASANA_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

async function getTaskListGid() {
  const res = await client.get('/users/me/user_task_list', {
    params: { workspace: process.env.ASANA_WORKSPACE_ID },
  });
  return res.data.data.gid;
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function getTodayTasks() {
  const today = todayStr();
  const gid = await getTaskListGid();

  const [completedRes, incompleteRes] = await Promise.all([
    client.get(`/user_task_lists/${gid}/tasks`, {
      params: {
        completed_since: `${today}T00:00:00.000Z`,
        opt_fields: 'name,completed,due_on',
      },
    }),
    client.get(`/user_task_lists/${gid}/tasks`, {
      params: {
        opt_fields: 'name,completed,due_on',
      },
    }),
  ]);

  const completed = completedRes.data.data.filter((t) => t.completed);
  const undone = incompleteRes.data.data.filter(
    (t) => !t.completed && t.due_on === today
  );

  return { completed, undone };
}

module.exports = { getTodayTasks };
