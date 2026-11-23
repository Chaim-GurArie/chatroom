var express = require('express');
const validator = require('validator');
const REGISTER_TIMEOUT = 30;
const USERS = [];
var router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
  //res.render('index', { title: 'Express' });
  res.render('login', { title: 'Login', registered: req.query.registered === '1' });
});

router.get('/register', function (req, res, next) {
  //res.render('register', { title: 'Register' });
  res.render('register', { title: 'Register', data: req.cookies.registerData || {} });
});


router.post('/register/personal-info-card', function (req, res, next) {
  console.log(req.body)
  const email = (req.body.email || '').trim().toLowerCase();
  const username = (req.body.username || '').trim();
  const userLastName = (req.body.userLastName || '').trim();

  const validationError = validatePersonalInfo({ email, username, userLastName });
  if (validationError) {
    return res.status(400).json(validationError);
  }
  if (USERS.some(u => u.email === email)) {
    return res.status(409).json({ field: 'email', message: 'This email is already registered.' });
  }
  res.cookie('registerData', { email, username, userLastName }, { maxAge: REGISTER_TIMEOUT * 1000, httpOnly: true });
  res.json({ ok: true })
});

router.post('/register/credentials-card', function (req, res, next) {
  console.log(req.body)
  const registerData = req.cookies.registerData;
  if (!registerData) {
    return res.status(410).json({ message: 'Registration session expired. Please start over.' });
  }
  const password = (req.body.password || '').trim();
  const confirmPassword = (req.body.confirmPassword || '').trim();

  const passwordError = validatePassword({password, confirmPassword});
  if (passwordError) {
    return res.status(400).json(passwordError);
  }
  if (USERS.some(u => u.email === registerData.email)) {
  return res.status(409).json({ field: 'email', message: 'this email is already in use, please choose another one' });
}
  USERS.push({
    email: registerData.email,
    username: registerData.username,
    userLastName: registerData.userLastName,
    password: password
  });
  res.clearCookie('registerData');
res.json({ ok: true })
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
      return { field: 'confirmPassword', message: 'Passwords do not match.'};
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



module.exports = router;
