/**
 * @file REST API controller for messages (mounted under /api). All responses are JSON.
 */

const Message = require('../models/Message');
const User = require('../models/User');
const { Op } = require('sequelize');

const MAX_MESSAGE_LENGTH = 500;


/**
 * GET /api/messages - returns all messages with their author, oldest first.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} JSON `{ messages }`, or 500 on server error.
 */
async function getMessages(req, res){
        try {
        const messages = await Message.findAll({
            include: [{
                model: User,
                attributes: ['id', 'username', 'userLastName']
            }
            ],
            order: [['createdAt', 'ASC']]
        })
        return res.json({ messages })
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

/**
 * POST /api/messages - creates a message for the logged-in user.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} 201 with `{ message }` (including its author), 400 on invalid content, 500 on server error.
 */
async function createMessage(req, res){
     const content = (req.body.content || '').trim();
    if (!content) {
        return res.status(400).json({ message: 'Message content cannot be empty.' });
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({ message: 'Message is too long (max 500 characters).' });
    }
    try {
        const newMessage = await Message.create({
            content: content,
            UserId: req.session.userId
        });

        const messageWithUser = await Message.findByPk(newMessage.id, {
            include: [
                {
                    model: User,
                    attributes: ['id', 'username', 'userLastName']
                }
            ]
        });
        return res.status(201).json({ message: messageWithUser });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}


/**
 * PUT /api/messages/:id - edits the content of a message. Only the owner may edit it.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} 200 with `{ message }`, 400 on invalid content, 403 if not the owner, 404 if not found, 500 on server error.
 */
async function updateMessage(req, res){
     const content = (req.body.content || '').trim();
    if (!content) {
        return res.status(400).json({ message: 'Message content cannot be empty.' });
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({ message: 'Message is too long (max 500 characters).' });
    }

    try {
        const message = await Message.findByPk(req.params.id);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }

        if (message.UserId !== req.session.userId) {
            return res.status(403).json({ message: 'You are not allowed to edit this message.' });
        }

        await message.update({ content });

        const updatedMessage = await Message.findByPk(message.id, {
            include: [
                {
                    model: User,
                    attributes: ['id', 'username', 'userLastName']
                }
            ]
        });

        return res.status(200).json({ message: updatedMessage });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

/**
 * DELETE /api/messages/:id - soft-deletes a message. Only the owner may delete it.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} 200 with `{ ok: true, id }`, 403 if not the owner, 404 if not found, 500 on server error.
 */
async function deleteMessage(req, res){
        try {
        const message = await Message.findByPk(req.params.id);
        if (!message) {
            return res.status(404).json({ message: 'Message not found.' });
        }

        if (message.UserId !== req.session.userId) {
            return res.status(403).json({ message: 'You are not allowed to delete this message.' });
        }

        await message.destroy();

        return res.status(200).json({ ok: true, id: message.id });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}

/**
 * GET /api/messages/search?q=text - returns messages whose content contains the query (SQL LIKE).
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} JSON `{ messages }`, 400 on an empty query, 500 on server error.
 */
async function searchMessage(req, res){
        const query = (req.query.q || '').trim();
    if (!query) {
        return res.status(400).json({ message: 'Search query cannot be empty.' });
    }
    try {
        const messages = await Message.findAll({
            where: {
                content: {
                    [Op.like]: `%${query}%`
                }
            },
            include: [
                {
                    model: User,
                    attributes: ['id', 'username', 'userLastName']
                }
            ],
            order: [['createdAt', 'ASC']]
        });

        return res.json({ messages })
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
}




module.exports={getMessages,createMessage,updateMessage,deleteMessage,searchMessage};