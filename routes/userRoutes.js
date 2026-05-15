const express = require('express');
const router = express.Router();
const { getElections, vote } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/elections', getElections);
router.post('/vote', vote);

module.exports = router;
