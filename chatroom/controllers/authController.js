/**
 * @file Authentication controller: login/logout pages and the two-step registration flow.
 */

const validator = require('validator');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const { validatePersonalInfo, validatePassword, isValidEmail } = require('../utils/validators');

const REGISTER_TIMEOUT = 30;
const EMAIL_IN_USE_MSG = 'this email is already in use, please choose another one';

/**
 * Renders the login page (home page).
 * Reads and clears one-time flash values stored in the session:
 * `loginError` (failed login message) and `registerSuccess` (shown after a completed registration).
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function showLogin(req, res) {
    const error = req.session.loginError;
    delete req.session.loginError;

    const registered = req.session.registerSuccess;
    delete req.session.registerSuccess;
    res.render('login', { title: 'Login', registered, error });
}

/**
 * Renders the registration page.
 * Prefills step 1 from the `registerData` cookie, if it has not expired yet.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function showRegister(req, res) {
    res.render('register', { title: 'Register', data: req.cookies.registerData || {} });
}


/**
 * Handles the login form (POST /login).
 * Validates the input, checks the user and the bcrypt password hash, and on success
 * regenerates the session (prevents session fixation) before storing the user in it.
 * On failure, stores an error message in the session and redirects back to the login page (PRG pattern).
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Forwards session errors to the Express error handler.
 * @returns {Promise<void>}
 */
async function login(req, res,next) {
 const password = (req.body.password || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();

  if (!password || !email) {
    req.session.loginError = 'Email and password are required.';
    return res.redirect('/');
  }
  if (!validator.isLength(password, { min: 6, max: 32 }) || !isValidEmail(email)) {
    req.session.loginError = 'Invalid email or password.';
    return res.redirect('/');
  }
  try {
    const existingUser = await User.findOne({ where: { email } });
    if (!existingUser) {
      req.session.loginError = 'Invalid email or password.';
      return res.redirect('/');
    }
    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
      req.session.loginError = 'Invalid email or password.';
      return res.redirect('/');
    }
    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.userId = existingUser.id;
      req.session.username = existingUser.username;
      return res.redirect('/chatroom');
    });
  }
  catch (err) {
    console.error(err);
    req.session.loginError = 'Server error, please try again.';
    return res.redirect('/');
  }
}

/**
 * Logs the user out (POST /logout): destroys the session and clears the session cookie.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function logout(req, res){
      req.session.destroy(function (err) {
    if (err) {
      console.error(err);
      return res.redirect('/chatroom');
    }
    res.clearCookie('connect.sid');
    return res.redirect('/');
  });
}

/**
 * Registration step 1 (POST /register/personal-info-card).
 * Validates email, first name and last name, checks that the email is not taken,
 * and saves the data in a short-lived `registerData` cookie (`REGISTER_TIMEOUT` seconds).
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} JSON: `{ ok: true }` on success, `{ field, message }` with 400/409 on failure, 500 on server error.
 */
async function registerPersonalInfo(req, res){
 const email = (req.body.email || '').trim().toLowerCase();
  const username = (req.body.username || '').trim();
  const userLastName = (req.body.userLastName || '').trim();

  const validationError = validatePersonalInfo({ email, username, userLastName });
  if (validationError) {
    return res.status(400).json(validationError);
  }

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        field: 'email',
        message: EMAIL_IN_USE_MSG
      });
    }

    res.cookie('registerData', { email, username, userLastName }, {
      maxAge: REGISTER_TIMEOUT * 1000,
      httpOnly: true
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

/**
 * Registration step 2 (POST /register/credentials-card).
 * Requires the `registerData` cookie from step 1 (410 if expired), validates the passwords,
 * hashes the password with bcrypt and creates the user.
 * A unique-constraint error (race between two registrations) is also reported as 409.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} JSON: `{ ok: true }` on success, `{ field?, message }` with 400/409/410 on failure, 500 on server error.
 */
async function registerCredentials(req, res){
     const registerData = req.cookies.registerData;
  if (!registerData) {
    return res.status(410).json({ message: 'Registration session expired. Please start over.' });
  }

  const { email, username, userLastName } = registerData;
  const password = (req.body.password || '').trim();
  const confirmPassword = (req.body.confirmPassword || '').trim();

  const passwordError = validatePassword({ password, confirmPassword });
  if (passwordError) {
    return res.status(400).json(passwordError);
  }

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        field: 'email',
        message: EMAIL_IN_USE_MSG
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      email: email,
      username: username,
      userLastName: userLastName,
      password: hashedPassword
    });

    res.clearCookie('registerData');
    req.session.registerSuccess = true;
    return res.json({ ok: true });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        field: 'email',
        message: EMAIL_IN_USE_MSG
      });
    }
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }

}


module.exports = { showLogin, showRegister,login,logout,registerPersonalInfo,registerCredentials};