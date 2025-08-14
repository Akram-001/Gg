const express = require('express');
const multer = require('multer');
const path = require('path');
const {
	getBranding,
	setBranding,
	listAnime,
	getAnime,
	createAnime,
	updateAnime,
	deleteAnime,
	listUsers,
	updateUser,
	deleteUser,
	listCommentsByAnimeId,
	deleteComment,
} = require('../store/db');
const { requirePermission, requireRole, PERMISSIONS, ROLES } = require('../middleware/auth');

const upload = multer({ dest: path.join(__dirname, '..', '..', 'public', 'uploads') });
const router = express.Router();

// Admin dashboard home
router.get('/', requireRole(ROLES.ADMIN), (req, res) => {
	res.render('pages/admin/dashboard', {
		title: 'Admin Dashboard',
		branding: getBranding(),
		anime: listAnime(),
		users: listUsers(),
		pageClass: 'theme-admin',
	});
});

// Anime management
router.post('/anime', requireRole(ROLES.VICE_ADMIN), (req, res) => {
	const { title, description, genres } = req.body;
	createAnime({ title, description, genres: (genres || '').split(',').map((g) => g.trim()), rating: 0, banner: '/public/img/sample/anime_placeholder_banner.jpg', poster: '/public/img/sample/anime_placeholder_poster.jpg' });
	res.redirect('/admin');
});
router.post('/anime/:id', requireRole(ROLES.VICE_ADMIN), (req, res) => {
	const { title, description, genres } = req.body;
	updateAnime(req.params.id, { title, description, genres: (genres || '').split(',').map((g) => g.trim()) });
	res.redirect('/admin');
});
router.post('/anime/:id/delete', requireRole(ROLES.ADMIN), (req, res) => {
	deleteAnime(req.params.id);
	res.redirect('/admin');
});

// User management
router.post('/users/:id/role', requireRole(ROLES.ADMIN), (req, res) => {
	const { role } = req.body;
	updateUser(req.params.id, { role });
	res.redirect('/admin');
});
router.post('/users/:id/delete', requireRole(ROLES.ADMIN), (req, res) => {
	deleteUser(req.params.id);
	res.redirect('/admin');
});

// Comments management
router.post('/comments/:animeId/:commentId/delete', requireRole(ROLES.MODERATOR), (req, res) => {
	deleteComment(req.params.commentId);
	res.redirect('/admin');
});

// Branding
router.post('/branding', requireRole(ROLES.ADMIN), upload.none(), (req, res) => {
	const { name, logo } = req.body;
	setBranding({ name: name || 'AniFlare', logo: logo || '/public/img/logo.svg' });
	res.redirect('/admin');
});

module.exports = router;