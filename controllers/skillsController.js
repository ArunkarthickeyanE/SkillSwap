const db = require('../config/db');

// @desc    Get all skills with filters
// @route   GET /api/skills
const getSkills = async (req, res) => {
    const { type, category, search, exclude } = req.query;
    let query = 'SELECT s.*, u.name as user_name FROM skills s JOIN users u ON s.user_id = u.id WHERE 1=1';
    let params = [];

    if (type) {
        query += ' AND s.type = ?';
        params.push(type);
    }
    if (category) {
        query += ' AND s.category = ?';
        params.push(category);
    }
    if (search) {
        query += ' AND (s.skill_name LIKE ? OR s.description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    if (exclude && exclude !== 'undefined') {
        query += ' AND s.user_id != ?';
        params.push(parseInt(exclude));
    }

    query += ' ORDER BY s.created_at DESC';

    try {
        const [skills] = await db.execute(query, params);
        res.json({ success: true, count: skills.length, skills });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error fetching skills' });
    }
};

// @desc    Create a new skill
// @route   POST /api/skills
const createSkill = async (req, res) => {
    const { type, category, skill_name, description } = req.body;
    const userId = req.user.id;
    console.log('Creating skill for user:', userId, { type, category, skill_name });

    if (!type || !category || !skill_name) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    try {
        const [result] = await db.execute(
            'INSERT INTO skills (user_id, type, category, skill_name, description) VALUES (?, ?, ?, ?, ?)',
            [userId, type, category, skill_name, description || '']
        );

        res.status(201).json({
            success: true,
            message: 'Skill posted successfully',
            skillId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error creating skill' });
    }
};

// @desc    Get skills by user ID
// @route   GET /api/skills/user/:id
const getUserSkills = async (req, res) => {
    try {
        const [skills] = await db.execute('SELECT * FROM skills WHERE user_id = ?', [req.params.id]);
        res.json({ success: true, skills });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error fetching user skills' });
    }
};

module.exports = { getSkills, createSkill, getUserSkills };
