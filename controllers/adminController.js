const db = require('../config/db');

exports.createElection = async (req, res) => {
    const { title, start_date, end_date } = req.body;

    try {
        const [result] = await db.query(
            'INSERT INTO Elections (title, start_date, end_date) VALUES (?, ?, ?)',
            [title, start_date, end_date]
        );
        res.status(201).json({ message: 'Election created successfully', electionId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.addCandidate = async (req, res) => {
    const { name, party, election_id } = req.body;

    try {
        const [result] = await db.query(
            'INSERT INTO Candidates (name, party, election_id) VALUES (?, ?, ?)',
            [name, party, election_id]
        );
        res.status(201).json({ message: 'Candidate added successfully', candidateId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getVoteResults = async (req, res) => {
    const { election_id } = req.params;

    try {
        const query = `
            SELECT 
                c.id AS candidate_id,
                c.name AS candidate_name,
                c.party,
                COUNT(v.id) AS total_votes
            FROM Candidates c
            LEFT JOIN Votes v ON c.id = v.candidate_id
            WHERE c.election_id = ?
            GROUP BY c.id
            ORDER BY total_votes DESC
        `;
        
        const [results] = await db.query(query, [election_id]);
        res.json({ election_id, results });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
