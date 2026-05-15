const db = require('../config/db');

exports.getElections = async (req, res) => {
    try {
        // Fetch all elections
        const [elections] = await db.query('SELECT * FROM Elections');
        
        // Also fetch candidates to construct a nested JSON
        const [candidates] = await db.query('SELECT id, name, party, election_id FROM Candidates');
        
        const electionsWithCandidates = elections.map(election => {
            return {
                ...election,
                candidates: candidates.filter(c => c.election_id === election.id)
            };
        });

        res.json(electionsWithCandidates);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.vote = async (req, res) => {
    const { candidate_id, election_id } = req.body;
    const user_id = req.user.id; // From authMiddleware

    try {
        // The unique constraint on (user_id, election_id) prevents multiple votes
        await db.query(
            'INSERT INTO Votes (user_id, candidate_id, election_id) VALUES (?, ?, ?)',
            [user_id, candidate_id, election_id]
        );
        res.status(201).json({ message: 'Vote cast successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'You have already voted in this election' });
        }
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
