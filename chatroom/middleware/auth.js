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

module.exports = { requireLogin, redirectIfLoggedIn};