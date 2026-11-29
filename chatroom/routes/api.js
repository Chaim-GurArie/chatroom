const express = require('express');
const router = express.Router();

const {getMessages,createMessage,updateMessage,deleteMessage,searchMessage}=require('../controllers/messagesController');
const {requireApiLogin}=require('../middleware/auth');

router.use(requireApiLogin);

router.get('/messages', getMessages);

router.post('/messages', createMessage);

router.put('/messages/:id', updateMessage) ;

router.delete('/messages/:id', deleteMessage);

router.get('/messages/search', searchMessage); 


module.exports = router;