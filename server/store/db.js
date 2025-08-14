const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

function ensureDb() {
	if (!fs.existsSync(path.dirname(DB_PATH))) {
		fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
	}
	if (!fs.existsSync(DB_PATH)) {
		const initial = {
			branding: { name: 'AniFlare', logo: '/public/img/logo.svg' },
			users: [],
			anime: [],
			manga: [],
			news: [],
			comments: [],
			watchlists: [],
		};
		fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
	}
}

function readDb() {
	ensureDb();
	const raw = fs.readFileSync(DB_PATH, 'utf-8');
	return JSON.parse(raw);
}

function writeDb(db) {
	fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Branding
function getBranding() {
	return readDb().branding;
}
function setBranding(branding) {
	const db = readDb();
	db.branding = branding;
	writeDb(db);
}

// Users
function getUserById(id) {
	return readDb().users.find((u) => u.id === id) || null;
}
function getUserByEmail(email) {
	return readDb().users.find((u) => u.email === email) || null;
}
function listUsers() {
	return readDb().users;
}
function createUser(user) {
	const db = readDb();
	const newUser = { id: uuidv4(), role: 'Member', createdAt: Date.now(), ...user };
	db.users.push(newUser);
	writeDb(db);
	return newUser;
}
function updateUser(id, updates) {
	const db = readDb();
	const idx = db.users.findIndex((u) => u.id === id);
	if (idx === -1) return null;
	db.users[idx] = { ...db.users[idx], ...updates };
	writeDb(db);
	return db.users[idx];
}
function deleteUser(id) {
	const db = readDb();
	db.users = db.users.filter((u) => u.id !== id);
	writeDb(db);
}

// Anime
function listAnime() {
	return readDb().anime;
}
function getAnime(id) {
	return readDb().anime.find((a) => a.id === id) || null;
}
function createAnime(anime) {
	const db = readDb();
	const newAnime = { id: uuidv4(), createdAt: Date.now(), episodes: [], ...anime };
	db.anime.push(newAnime);
	writeDb(db);
	return newAnime;
}
function updateAnime(id, updates) {
	const db = readDb();
	const idx = db.anime.findIndex((a) => a.id === id);
	if (idx === -1) return null;
	db.anime[idx] = { ...db.anime[idx], ...updates };
	writeDb(db);
	return db.anime[idx];
}
function deleteAnime(id) {
	const db = readDb();
	db.anime = db.anime.filter((a) => a.id !== id);
	writeDb(db);
}

// Manga
function listManga() {
	return readDb().manga;
}
function getManga(id) {
	return readDb().manga.find((m) => m.id === id) || null;
}
function createManga(manga) {
	const db = readDb();
	const newManga = { id: uuidv4(), createdAt: Date.now(), chapters: [], ...manga };
	db.manga.push(newManga);
	writeDb(db);
	return newManga;
}

// News
function listNews() {
	return readDb().news;
}
function getNews(id) {
	return readDb().news.find((n) => n.id === id) || null;
}
function createNews(article) {
	const db = readDb();
	const newArticle = { id: uuidv4(), createdAt: Date.now(), ...article };
	db.news.push(newArticle);
	writeDb(db);
	return newArticle;
}

// Comments
function listCommentsByAnimeId(animeId) {
	return readDb().comments.filter((c) => c.animeId === animeId);
}
function addComment(comment) {
	const db = readDb();
	const newComment = { id: uuidv4(), createdAt: Date.now(), ...comment };
	db.comments.push(newComment);
	writeDb(db);
	return newComment;
}
function deleteComment(id) {
	const db = readDb();
	db.comments = db.comments.filter((c) => c.id !== id);
	writeDb(db);
}

// Watchlists
function getWatchlist(userId) {
	return readDb().watchlists.find((w) => w.userId === userId) || { userId, items: [] };
}
function addToWatchlist(userId, animeId) {
	const db = readDb();
	let wl = db.watchlists.find((w) => w.userId === userId);
	if (!wl) {
		wl = { userId, items: [] };
		db.watchlists.push(wl);
	}
	if (!wl.items.includes(animeId)) wl.items.push(animeId);
	writeDb(db);
	return wl;
}
function removeFromWatchlist(userId, animeId) {
	const db = readDb();
	let wl = db.watchlists.find((w) => w.userId === userId);
	if (!wl) return { userId, items: [] };
	wl.items = wl.items.filter((id) => id !== animeId);
	writeDb(db);
	return wl;
}

module.exports = {
	readDb,
	writeDb,
	getBranding,
	setBranding,
	getUserById,
	getUserByEmail,
	listUsers,
	createUser,
	updateUser,
	deleteUser,
	listAnime,
	getAnime,
	createAnime,
	updateAnime,
	deleteAnime,
	listManga,
	getManga,
	createManga,
	listNews,
	getNews,
	createNews,
	listCommentsByAnimeId,
	addComment,
	deleteComment,
	getWatchlist,
	addToWatchlist,
	removeFromWatchlist,
};