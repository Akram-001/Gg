const { getUserById } = require('../store/db');
const { ROLES, PERMISSIONS, roleHasPermission } = require('../roles');

function attachUserFromSession(req, res, next) {
	const userId = req.session && req.session.userId;
	if (!userId) {
		res.locals.currentUser = null;
		res.locals.roles = ROLES;
		res.locals.hasPermission = () => false;
		return next();
	}
	const user = getUserById(userId);
	res.locals.currentUser = user || null;
	res.locals.roles = ROLES;
	res.locals.hasPermission = (permission) => {
		if (!user) return false;
		return roleHasPermission(user.role, permission);
	};
	next();
}

function requireLogin(req, res, next) {
	if (!req.session || !req.session.userId) {
		return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
	}
	next();
}

function requireRole(minRole) {
	return (req, res, next) => {
		const user = res.locals.currentUser;
		if (!user) return res.status(403).render('pages/403', { title: 'Forbidden' });
		const rolesOrder = Object.values(ROLES);
		if (rolesOrder.indexOf(user.role) < rolesOrder.indexOf(minRole)) {
			return res.status(403).render('pages/403', { title: 'Forbidden' });
		}
		next();
	};
}

function requirePermission(permission) {
	return (req, res, next) => {
		const user = res.locals.currentUser;
		if (!user || !roleHasPermission(user.role, permission)) {
			return res.status(403).render('pages/403', { title: 'Forbidden' });
		}
		next();
	};
}

module.exports = {
	attachUserFromSession,
	requireLogin,
	requireRole,
	requirePermission,
	PERMISSIONS,
	ROLES,
};