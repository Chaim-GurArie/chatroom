/**
 * @file Authentication middleware for pages and for the REST API.
 */

/**
 * Allows the request only for a logged-in user; otherwise redirects to the login page.
 * Used on HTML page routes.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Continues to the next handler.
 * @returns {void}
 */
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/');
  }
  next();
}

/**
 * Redirects a logged-in user to /chatroom (used on the login and register pages).
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Continues to the next handler.
 * @returns {void}
 */
function redirectIfLoggedIn(req, res, next) {
  if (req.session.userId) {
    return res.redirect('/chatroom');
  }
  next();
}

/**
 * API version of `requireLogin`: responds with 401 JSON instead of redirecting.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Continues to the next handler.
 * @returns {void}
 */
function requireApiLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Not logged in' });
    }
    next();
}

module.exports = { requireLogin, redirectIfLoggedIn,requireApiLogin};