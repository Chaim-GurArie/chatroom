var express = require('express');
const validator = require('validator');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Message = require('../models/Message');
const REGISTER_TIMEOUT = 30;
const EMAIL_IN_USE_MSG='this email is already in use, please choose another one';
var router = express.Router();

/* GET home page. */
router.get('/', redirectIfLoggedIn, function (req, res, next) {
  const error = req.session.loginError;
  delete req.session.loginError;

  const registered = req.session.registerSuccess;
  delete req.session.registerSuccess;
  res.render('login', { title: 'Login', registered, error });
});

router.get('/register', redirectIfLoggedIn, function (req, res, next) {
  res.render('register', { title: 'Register', data: req.cookies.registerData || {} });
});

router.get('/chatroom', requireLogin, function (req, res, next) {
  const error = req.session.chatError;
  delete req.session.chatError;
  res.render('chatroom', { title: 'Chatroom', username: req.session.username, userId: req.session.userId, error });
});

router.post('/logout', requireLogin, function (req, res, next) {
  req.session.destroy(function (err) {
    if (err) {
      console.error(err);
      return res.redirect('/chatroom');
    }
    res.clearCookie('connect.sid');
    return res.redirect('/');
  });
});


router.post('/register/personal-info-card', async function (req, res, next) {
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
});

router.post('/register/credentials-card', async function (req, res, next) {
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
    return res.status(409).json({ field: 'email',
      message:EMAIL_IN_USE_MSG }); 
  }
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async function (req, res, next) {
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
});


router.post('/messages', requireLogin, async function (req, res, next) {
  const content = (req.body.content || '').trim();
  if (content.length > 500 || !content) {
    req.session.chatError = 'Message must be 1-500 characters.';
    return res.redirect('/chatroom')
  }
  try {
    await Message.create({
      content: content,
      UserId: req.session.userId
    });

  } catch (err) {
    console.error(err);
    req.session.chatError = 'Server error, please try again.';
    return res.redirect('/chatroom')
  }
  return res.redirect('/chatroom')
});

router.post('/messages/:id/delete', requireLogin, async function (req, res, next) {

  try {
    const message = await Message.findByPk(req.params.id);
    if (!message) {
      req.session.chatError = 'Message not found.';
      return res.redirect('/chatroom');
    }

    if (message.UserId !== req.session.userId) {
      req.session.chatError = 'You are not allowed to delete this message.';
      return res.redirect('/chatroom');
    }

    await message.destroy();

  } catch (err) {
    console.error(err);
    req.session.chatError = 'Server error, please try again.';
    return res.redirect('/chatroom')
  }
  return res.redirect('/chatroom');

});



function validatePersonalInfo({ email, username, userLastName }) {

  if (!validator.isEmail(email) || !validator.isLength(email, { max: 32 })) {
    return { field: 'email', message: 'Invalid email address.' };
  }

  if (!isValidEnglishName(username)) {
    return { field: 'username', message: 'Invalid username.' };
  }
  if (!isValidEnglishName(userLastName)) {
    return { field: 'userLastName', message: 'Invalid last name.' };
  }
  return null;
}

function isValidEnglishName(value) {
  return validator.isAlpha(value, 'en-US') && validator.isLength(value, { min: 3, max: 32 });
}

function validatePassword({ password, confirmPassword }) {
  if (!isValidPassword(password)) {
    return { field: 'password', message: 'Invalid password.' };
  }
  if (!isValidPassword(confirmPassword)) {
    return { field: 'confirmPassword', message: 'Invalid password.' };
  }
  if (password !== confirmPassword) {
    return { field: 'confirmPassword', message: 'Passwords do not match.' };
  }
}

function isValidPassword(value) {
  return validator.isLength(value, { min: 6, max: 32 }) &&
    validator.isStrongPassword(value, {
      minLength: 6,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1
    });
}

function isValidEmail(value) {
  return validator.isEmail(value) && validator.isLength(value, { max: 32 });
}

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




module.exports = router;
