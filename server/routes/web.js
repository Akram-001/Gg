const express = require('express');
const { v4: uuidv4 } = require('uuid');
const {
	getBranding,
	listAnime,
	getAnime,
	listManga,
	getManga,
	listNews,
	getNews,
	listCommentsByAnimeId,
	addComment,
	getUserByEmail,
	createUser,
	getWatchlist,
	addToWatchlist,
	removeFromWatchlist,
} = require('../store/db');
const { requireLogin, PERMISSIONS } = require('../middleware/auth');
const { ROLES } = require('../roles');

const router = express.Router();

// Helper to pick some lists for home
function getHomeLists() {
	const anime = listAnime();
	return {
		continueWatching: anime.slice(0, 10),
		popularThisSeason: anime.slice().reverse().slice(0, 10),
		newReleases: anime.slice(-10),
		recommended: anime.slice(0, 10),
	};
}

router.get('/', (req, res) => {
	const branding = getBranding();
	const lists = getHomeLists();
	res.render('pages/home', {
		title: 'Home',
		branding,
		lists,
		pageClass: 'theme-home',
	});
});

router.get('/browse', (req, res) => {
	const { genre, q } = req.query;
	let anime = listAnime();
	if (genre) anime = anime.filter((a) => a.genres.includes(genre));
	if (q) anime = anime.filter((a) => a.title.toLowerCase().includes(String(q).toLowerCase()));
	res.render('pages/browse', { title: 'Browse', anime, pageClass: 'theme-browse' });
});

router.get('/anime/:id', (req, res) => {
	const anime = getAnime(req.params.id);
	if (!anime) return res.status(404).render('pages/404', { title: 'Not Found' });
	const comments = listCommentsByAnimeId(anime.id);
	const recommended = listAnime().filter((a) => a.id !== anime.id).slice(0, 6);
	res.render('pages/anime_details', {
		title: anime.title,
		anime,
		comments,
		recommended,
		pageClass: 'theme-anime-details',
	});
});

router.post('/anime/:id/comments', (req, res) => {
	const anime = getAnime(req.params.id);
	if (!anime) return res.status(404).render('pages/404', { title: 'Not Found' });
	const user = res.locals.currentUser;
	if (!user) return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
	// Member and above can comment
	if (![ROLES.MEMBER, ROLES.VIP, ROLES.MODERATOR, ROLES.VICE_ADMIN, ROLES.ADMIN].includes(user.role)) {
		return res.status(403).render('pages/403', { title: 'Forbidden' });
	}
	const text = (req.body.text || '').trim();
	if (text.length === 0) return res.redirect('/anime/' + anime.id + '#comments');
	addComment({ animeId: anime.id, userId: user.id, username: user.username || user.email, text });
	res.redirect('/anime/' + anime.id + '#comments');
});

router.get('/watch/:animeId/episode/:episodeId', (req, res) => {
	const anime = getAnime(req.params.animeId);
	if (!anime) return res.status(404).render('pages/404', { title: 'Not Found' });
	const episode = anime.episodes.find((e) => e.id === req.params.episodeId) || anime.episodes[0];
	res.render('pages/player', {
		title: `${anime.title} - ${episode.title}`,
		anime,
		episode,
		pageClass: 'theme-player',
	});
});

router.get('/manga', (req, res) => {
	const manga = listManga();
	res.render('pages/manga', { title: 'Manga', manga, pageClass: 'theme-manga' });
});

router.get('/manga/:id', (req, res) => {
	const manga = getManga(req.params.id);
	if (!manga) return res.status(404).render('pages/404', { title: 'Not Found' });
	res.render('pages/manga_details', { title: manga.title, manga, pageClass: 'theme-manga' });
});

router.get('/news', (req, res) => {
	const news = listNews().slice().sort((a, b) => b.createdAt - a.createdAt);
	res.render('pages/news', { title: 'News', news, pageClass: 'theme-news' });
});

router.get('/news/:id', (req, res) => {
	const article = getNews(req.params.id);
	if (!article) return res.status(404).render('pages/404', { title: 'Not Found' });
	const related = listNews().filter((n) => n.id !== article.id).slice(0, 4);
	res.render('pages/news_article', { title: article.title, article, related, pageClass: 'theme-news' });
});

router.get('/premium', (req, res) => {
	res.render('pages/premium', { title: 'Premium', pageClass: 'theme-premium' });
});

router.get('/profile', requireLogin, (req, res) => {
	const user = res.locals.currentUser;
	const watchlist = user ? getWatchlist(user.id) : { items: [] };
	const allAnime = listAnime();
	res.render('pages/profile', { title: 'Profile', watchlist, allAnime, pageClass: 'theme-profile' });
});

router.post('/watchlist/add/:animeId', requireLogin, (req, res) => {
	const user = res.locals.currentUser;
	addToWatchlist(user.id, req.params.animeId);
	res.redirect('/profile');
});
router.post('/watchlist/remove/:animeId', requireLogin, (req, res) => {
	const user = res.locals.currentUser;
	removeFromWatchlist(user.id, req.params.animeId);
	res.redirect('/profile');
});

router.get('/settings', requireLogin, (req, res) => {
	res.render('pages/settings', { title: 'Settings', pageClass: 'theme-settings' });
});

// Auth
router.get('/login', (req, res) => {
	const next = req.query.next || '/';
	res.render('pages/login', { title: 'Login', next, pageClass: 'theme-login' });
});
router.post('/login', (req, res) => {
	const { email, password, next } = req.body;
	// Admin backdoor per requirements
	if (email === 'akramgourri2007@gmail.com' && password === 'akram 123') {
		// Create or update admin user
		let user = getUserByEmail(email);
		if (!user) {
			user = createUser({ email, password, username: 'Admin', role: ROLES.ADMIN });
		} else {
			user.role = ROLES.ADMIN;
		}
		req.session.userId = user.id;
		return res.redirect(next || '/');
	}
	let user = getUserByEmail(email);
	if (!user || user.password !== password) {
		return res.render('pages/login', { title: 'Login', next: next || '/', error: 'Invalid credentials', pageClass: 'theme-login' });
	}
	req.session.userId = user.id;
	res.redirect(next || '/');
});
router.post('/logout', (req, res) => {
	req.session.destroy(() => {
		res.redirect('/');
	});
});

module.exports = router;