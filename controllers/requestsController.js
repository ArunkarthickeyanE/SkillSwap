const db = require('../config/db');

// @desc    Send a swap request
// @route   POST /api/requests
const sendRequest = async (req, res) => {
    const { receiver_id, sender_skill_id, receiver_skill_id } = req.body;
    const sender_id = req.user.id;

    if (!receiver_id || !sender_skill_id || !receiver_skill_id) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    try {
        // Check if a request already exists
        const [existing] = await db.execute(
            'SELECT * FROM swap_requests WHERE sender_id = ? AND receiver_id = ? AND status = "pending"',
            [sender_id, receiver_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'A pending request already exists for this user' });
        }

        const [result] = await db.execute(
            'INSERT INTO swap_requests (sender_id, receiver_id, sender_skill_id, receiver_skill_id) VALUES (?, ?, ?, ?)',
            [sender_id, receiver_id, sender_skill_id, receiver_skill_id]
        );

        res.status(201).json({
            success: true,
            message: 'Swap request sent successfully',
            requestId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error sending request' });
    }
};

// @desc    Get user requests (incoming and outgoing)
// @route   GET /api/requests
const getRequests = async (req, res) => {
    const userId = req.user.id;

    try {
        // Outgoing requests
        const [outgoing] = await db.execute(`
            SELECT r.*, u.name as receiver_name, s1.skill_name as my_skill, s2.skill_name as their_skill
            FROM swap_requests r
            JOIN users u ON r.receiver_id = u.id
            JOIN skills s1 ON r.sender_skill_id = s1.id
            JOIN skills s2 ON r.receiver_skill_id = s2.id
            WHERE r.sender_id = ?
        `, [userId]);

        // Incoming requests
        const [incoming] = await db.execute(`
            SELECT r.*, u.name as sender_name, s1.skill_name as their_skill, s2.skill_name as my_skill
            FROM swap_requests r
            JOIN users u ON r.sender_id = u.id
            JOIN skills s1 ON r.sender_skill_id = s1.id
            JOIN skills s2 ON r.receiver_skill_id = s2.id
            WHERE r.receiver_id = ?
        `, [userId]);

        res.json({ success: true, outgoing, incoming });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error fetching requests' });
    }
};

// @desc    Update request status (Accept/Reject/Complete)
// @route   PUT /api/requests/:id/status
const updateRequestStatus = async (req, res) => {
    const { status } = req.body;
    const requestId = req.params.id;
    const userId = req.user.id;

    if (!['accepted', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    try {
        // Verify user is the receiver (for accept/reject) or part of the swap (for complete)
        const [requests] = await db.execute('SELECT * FROM swap_requests WHERE id = ?', [requestId]);
        
        if (requests.length === 0) {
            return res.status(404).json({ success: false, message: 'Request not found' });
        }

        const request = requests[0];

        if (status === 'accepted' || status === 'rejected') {
            if (request.receiver_id !== userId) {
                return res.status(401).json({ success: false, message: 'Not authorized to update this request' });
            }
        }

        await db.execute('UPDATE swap_requests SET status = ? WHERE id = ?', [status, requestId]);

        res.json({ success: true, message: `Request ${status} successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error updating request' });
    }
};

module.exports = { sendRequest, getRequests, updateRequestStatus };
