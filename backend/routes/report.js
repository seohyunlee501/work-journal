const express = require('express');
const router = express.Router();
const { generateWeeklyReport, generateMonthlyReport } = require('../services/reportService');

router.get('/weekly', async (req, res) => {
  try {
    res.json(await generateWeeklyReport());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/monthly', async (req, res) => {
  try {
    res.json(await generateMonthlyReport());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
