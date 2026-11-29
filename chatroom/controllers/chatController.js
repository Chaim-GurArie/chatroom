/**
 * @file Chat page controller: renders the chatroom and handles the non-JS form actions (add/delete).
 */

const Message = require('../models/Message');
const MAX_MESSAGE_LENGTH = 500;

/**
 * Renders the chatroom page for the logged-in user.
 * Reads and clears the one-time `chatError` flash message from the session.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function showChatroom(req, res){
      const error = req.session.chatError;
  delete req.session.chatError;
  res.render('chatroom', { title: 'Chatroom', username: req.session.username, userId: req.session.userId, error });
}


/**
 * Creates a new message from the chat form (POST /messages).
 * Content must be 1 to `MAX_MESSAGE_LENGTH` characters. Always redirects back to /chatroom (PRG);
 * errors are passed through `req.session.chatError`.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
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


/**
 * Deletes a message from the delete modal form (POST /messages/:id/delete).
 * Only the message owner may delete it. Soft delete (the model is paranoid).
 * Always redirects back to /chatroom; errors are passed through `req.session.chatError`.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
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

