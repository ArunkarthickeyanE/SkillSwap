const express = require('express');
const router = express.Router();
const { sendMessage, getMessages } = require('../controllers/messagesController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/:swapId', protect, getMessages);

module.exports = router;
