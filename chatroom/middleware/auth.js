function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/');
  }
  next();
}

function redirectIfLoggedIn(req, res, next) {
  if (req.session.userId) {
    return res.redirect('/chatroom');
  }
  next();
}

function requireApiLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Not logged in' });
    }
    next();
}

module.exports = { requireLogin, redirectIfLoggedIn,requireApiLogin};