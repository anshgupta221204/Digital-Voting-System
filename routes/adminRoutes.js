const express = require('express');
const router = express.Router();
const { createElection, addCandidate, getVoteResults } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect, admin);

router.post('/elections', createElection);
router.post('/candidates', addCandidate);
router.get('/results/:election_id', getVoteResults);

module.exports = router;
