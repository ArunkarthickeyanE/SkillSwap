const db = require('../config/db');

// @desc    Send a message
// @route   POST /api/messages
const sendMessage = async (req, res) => {
    const { swap_id, receiver_id, message } = req.body;
    const sender_id = req.user.id;

    if (!swap_id || !receiver_id || !message) {
        return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }

    try {
        // Check if swap exists and is accepted
        const [swaps] = await db.execute(
            'SELECT * FROM swap_requests WHERE id = ? AND status = "accepted"',
            [swap_id]
        );

        if (swaps.length === 0) {
            return res.status(400).json({ success: false, message: 'Chat is only available for accepted swap requests' });
        }

        const [result] = await db.execute(
            'INSERT INTO messages (swap_id, sender_id, receiver_id, message) VALUES (?, ?, ?, ?)',
            [swap_id, sender_id, receiver_id, message]
        );

        res.status(201).json({
            success: true,
            message: 'Message sent',
            messageId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error sending message' });
    }
};

// @desc    Get messages for a specific swap
// @route   GET /api/messages/:swapId
const getMessages = async (req, res) => {
    const swapId = req.params.swapId;
    const userId = req.user.id;

    try {
        // Verify user is part of the swap
        const [swaps] = await db.execute(
            'SELECT * FROM swap_requests WHERE id = ? AND (sender_id = ? OR receiver_id = ?)',
            [swapId, userId, userId]
        );

        if (swaps.length === 0) {
            return res.status(401).json({ success: false, message: 'Not authorized to view these messages' });
        }

        const [messages] = await db.execute(
            'SELECT m.*, u.name as sender_name FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.swap_id = ? ORDER BY m.created_at ASC',
            [swapId]
        );

        res.json({ success: true, messages });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error fetching messages' });
    }
};

module.exports = { sendMessage, getMessages };
