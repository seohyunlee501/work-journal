const express = require('express');
const router = express.Router();
const { saveEntry, getEntryByDate, getAllDates } = require('../services/storageService');

router.get('/dates', async (req, res) => {
  try {
    res.json(await getAllDates());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/save', async (req, res) => {
  try {
    const { tasks, undone, learned, blocked, tomorrow } = req.body;
    const entry = await saveEntry({ tasks, undone, learned, blocked, tomorrow });
    res.json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:date', async (req, res) => {
  try {
    const entry = await getEntryByDate(req.params.date);
    if (!entry) return res.status(404).json({ error: '해당 날짜의 일지가 없습니다.' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
