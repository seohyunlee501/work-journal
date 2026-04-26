const express = require('express');
const router = express.Router();
const { getTodayTasks } = require('../services/asanaService');

router.get('/today', async (req, res) => {
  try {
    const { completed, undone } = await getTodayTasks();
    res.json({ tasks: completed, undone });
  } catch (err) {
    const detail = err.response?.data || err.message;
    console.error('[Asana 오류]', JSON.stringify(detail, null, 2));
    res.status(500).json({ error: detail });
  }
});

module.exports = router;
