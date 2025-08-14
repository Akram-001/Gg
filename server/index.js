const path = require('path');
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');

const { attachUserFromSession } = require('./middleware/auth');

const webRoutes = require('./routes/web');
const adminRoutes = require('./routes/admin');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Views
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static assets
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

// Parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

// Sessions
app.use(
	session({
		secret: process.env.SESSION_SECRET || 'super-secret-session',
		resave: false,
		saveUninitialized: false,
		cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
	})
);

// Attach user to res.locals
app.use(attachUserFromSession);

// Routes
app.use('/', webRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);

// 404
app.use((req, res) => {
	res.status(404).render('pages/404', { title: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
	console.error('Unhandled error:', err);
	res.status(500).render('pages/500', { title: 'Server Error', message: err.message });
});

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});