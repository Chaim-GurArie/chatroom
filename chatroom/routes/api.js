const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { Op } = require('sequelize');
const MAX_MESSAGE_LENGTH = 500;

router.use(requireApiLogin);

router.get('/messages', async function (req, res, next) {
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
});

router.post('/messages', async function (req, res, next) {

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
});

router.put('/messages/:id', async function (req, res, next) {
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
});

router.delete('/messages/:id', async function (req, res, next) {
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
});

router.get('/messages/search', async function (req, res, next) {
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
});





function requireApiLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Not logged in' });
    }
    next();
}

module.exports = router;