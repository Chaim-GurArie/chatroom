const express = require('express');
const router = express.Router();

const {showChatroom,addMessage,deleteMessage}=require('../controllers/chatController');
const { requireLogin } = require('../middleware/auth');


router.get('/chatroom', requireLogin, showChatroom );

router.post('/messages', requireLogin, addMessage);

router.post('/messages/:id/delete', requireLogin, deleteMessage);

module.exports = router;