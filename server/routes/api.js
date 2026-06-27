const express = require('express');
const { listAnime, getAnime, listManga, listNews } = require('../store/db');

const router = express.Router();

router.get('/anime', (req, res) => {
	res.json(listAnime());
});
router.get('/anime/:id', (req, res) => {
	const a = getAnime(req.params.id);
	if (!a) return res.status(404).json({ error: 'Not found' });
	res.json(a);
});
router.get('/manga', (req, res) => {
	res.json(listManga());
});
router.get('/news', (req, res) => {
	res.json(listNews());
});

module.exports = router;