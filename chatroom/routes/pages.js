const express = require('express');

const { showAccessibility } = require('../controllers/pagesController');

const router = express.Router();

/* GET accessibility statement (public). */
router.get('/accessibility', showAccessibility);

module.exports = router;
