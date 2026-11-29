const express = require('express');


const {showLogin,showRegister,login,logout,registerPersonalInfo,registerCredentials}=require('../controllers/authController');
const { requireLogin, redirectIfLoggedIn } = require('../middleware/auth');

const router = express.Router();


/* GET home page. */
router.get('/', redirectIfLoggedIn, showLogin);

router.get('/register', redirectIfLoggedIn, showRegister);

router.post('/login', login);

router.post('/logout', requireLogin, logout);

router.post('/register/personal-info-card', registerPersonalInfo);

router.post('/register/credentials-card', registerCredentials);

module.exports = router;
