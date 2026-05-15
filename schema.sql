CREATE DATABASE IF NOT EXISTS online_voting_system;
USE online_voting_system;

-- 1. Users Table
CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Voter') DEFAULT 'Voter'
);

-- 2. Elections Table
CREATE TABLE Elections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL
);

-- 3. Candidates Table
CREATE TABLE Candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    party VARCHAR(255) NOT NULL,
    election_id INT,
    FOREIGN KEY (election_id) REFERENCES Elections(id) ON DELETE CASCADE
);

-- 4. Votes Table
CREATE TABLE Votes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    candidate_id INT,
    election_id INT,
    UNIQUE KEY unique_vote_per_election (user_id, election_id), -- Ensure one user can vote only once per election
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES Candidates(id) ON DELETE CASCADE,
    FOREIGN KEY (election_id) REFERENCES Elections(id) ON DELETE CASCADE
);

-- Note: Added ON DELETE CASCADE to foreign keys to maintain referential integrity.

-- ==========================================
-- Sample Data Insertion
-- ==========================================

-- Insert Users
INSERT INTO Users (name, email, password, role) VALUES
('Admin User', 'admin@example.com', 'hashed_pw_admin', 'Admin'),
('Alice Smith', 'alice@example.com', 'hashed_pw_1', 'Voter'),
('Bob Johnson', 'bob@example.com', 'hashed_pw_2', 'Voter'),
('Charlie Brown', 'charlie@example.com', 'hashed_pw_3', 'Voter');

-- Insert Elections
INSERT INTO Elections (title, start_date, end_date) VALUES
('National Presidential Election 2026', '2026-11-03 08:00:00', '2026-11-03 20:00:00'),
('City Mayor Election', '2026-05-15 08:00:00', '2026-05-15 20:00:00');

-- Insert Candidates
INSERT INTO Candidates (name, party, election_id) VALUES
('John Doe', 'Liberty Party', 1),
('Jane Roe', 'Progress Party', 1),
('Eleanor Shellstrop', 'Good Place Party', 2),
('Michael Realman', 'Bad Place Party', 2);

-- Insert Sample Votes
-- (Simulating Alice, Bob, and Charlie voting in Election 1, and Alice voting in Election 2)
INSERT INTO Votes (user_id, candidate_id, election_id) VALUES
(2, 1, 1), -- Alice votes for John Doe in National Election
(3, 2, 1), -- Bob votes for Jane Roe in National Election
(4, 1, 1), -- Charlie votes for John Doe in National Election
(2, 3, 2); -- Alice votes for Eleanor Shellstrop in City Mayor Election

-- ==========================================
-- Query: Count Votes Per Candidate
-- ==========================================

SELECT 
    e.title AS Election,
    c.name AS Candidate,
    c.party AS Party,
    COUNT(v.id) AS Vote_Count
FROM 
    Candidates c
JOIN 
    Elections e ON c.election_id = e.id
LEFT JOIN 
    Votes v ON c.id = v.candidate_id
GROUP BY 
    c.id, c.name, c.party, e.title
ORDER BY 
    e.title ASC, Vote_Count DESC;
