const express = require('express');
const router = express.Router();
const { getSkills, createSkill, getUserSkills } = require('../controllers/skillsController');
const { protect } = require('../middleware/auth');

router.get('/', getSkills);
router.post('/', protect, createSkill);
router.get('/user/:id', getUserSkills);

module.exports = router;
