const Message = require('../models/Message');
const MAX_MESSAGE_LENGTH = 500;

async function showChatroom(req, res){
      const error = req.session.chatError;
  delete req.session.chatError;
  res.render('chatroom', { title: 'Chatroom', username: req.session.username, userId: req.session.userId, error });
}


async function addMessage(req, res){
      const content = (req.body.content || '').trim();
  if (content.length > MAX_MESSAGE_LENGTH || !content) {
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

}


async function deleteMessage(req, res){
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
}


module.exports={showChatroom,addMessage,deleteMessage};

