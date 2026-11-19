var express = require('express');
const validator = require('validator');
const REGISTER_TIMEOUT = 30;
const USERS = [{ email: 'test@mail.com' }];
var router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
  //res.render('index', { title: 'Express' });
  res.render('login', { title: 'Login' });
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
  res.cookie('registerData', { email, username, userLastName }, { maxAge: REGISTER_TIMEOUT * 1000, httpOnly: true });
  res.json({ ok: true })
});


function validatePersonalInfo({ email, username, userLastName }) {

  if (!validator.isEmail(email) || !validator.isLength(email, { max: 32 })) {
    return { field: 'email', message: 'Invalid email address.' };
  }
  if (USERS.some(u => u.email === email)) {
    return { field: 'email', message: 'This email is already registered.' };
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


module.exports = router;
