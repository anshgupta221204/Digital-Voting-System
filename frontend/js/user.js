const API_URL = 'http://localhost:5000/api/users';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user) {
    window.location.href = 'index.html';
}

// DOM Elements
document.getElementById('userNameDisplay').textContent = `Welcome, ${user.name}`;
const electionsList = document.getElementById('electionsList');
const logoutBtn = document.getElementById('logoutBtn');
const confirmVoteBtn = document.getElementById('confirmVoteBtn');

let selectedCandidateId = null;
let selectedElectionId = null;
const voteModal = new bootstrap.Modal(document.getElementById('voteModal'));

// Initialize
document.addEventListener('DOMContentLoaded', fetchElections);

logoutBtn.addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

async function fetchElections() {
    try {
        const response = await fetch(`${API_URL}/elections`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch elections');

        const elections = await response.json();
        renderElections(elections);
    } catch (error) {
        console.error(error);
        electionsList.innerHTML = `<div class="col-12 text-center text-danger p-5">Failed to load elections. Please try again later.</div>`;
    }
}

function renderElections(elections) {
    if (elections.length === 0) {
        electionsList.innerHTML = `<div class="col-12 text-center text-muted p-5">No active elections found.</div>`;
        return;
    }

    electionsList.innerHTML = elections.map(election => `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="glass-card p-4 h-100 d-flex flex-column">
                <span class="badge bg-primary badge-custom mb-3 align-self-start">Live Election</span>
                <h4 class="fw-bold mb-1">${election.title}</h4>
                <p class="text-muted small mb-4">Ends: ${new Date(election.end_date).toLocaleString()}</p>
                
                <h6 class="fw-bold mb-3">Candidates:</h6>
                <div class="candidates-container mb-4 flex-grow-1">
                    ${election.candidates.map(candidate => `
                        <div class="d-flex align-items-center justify-content-between p-2 mb-2 bg-light rounded shadow-sm">
                            <div>
                                <div class="fw-semibold">${candidate.name}</div>
                                <div class="text-muted smaller">${candidate.party}</div>
                            </div>
                            <button class="btn btn-primary btn-sm px-3" onclick="openVoteModal(${candidate.id}, '${candidate.name}', ${election.id}, '${election.title}')">
                                Vote
                            </button>
                        </div>
                    `).join('')}
                    ${election.candidates.length === 0 ? '<p class="text-muted small">No candidates added yet.</p>' : ''}
                </div>
            </div>
        </div>
    `).join('');
}

window.openVoteModal = (candidateId, candidateName, electionId, electionTitle) => {
    selectedCandidateId = candidateId;
    selectedElectionId = electionId;
    document.getElementById('selectedCandidateName').textContent = candidateName;
    document.getElementById('selectedElectionName').textContent = electionTitle;
    voteModal.show();
};

confirmVoteBtn.addEventListener('click', async () => {
    confirmVoteBtn.disabled = true;
    confirmVoteBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Processing...';

    try {
        const response = await fetch(`${API_URL}/vote`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                candidate_id: selectedCandidateId,
                election_id: selectedElectionId
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Your vote has been cast successfully!');
            voteModal.hide();
        } else {
            alert(data.message || 'Error casting vote');
        }
    } catch (error) {
        alert('Server error while casting vote.');
    } finally {
        confirmVoteBtn.disabled = false;
        confirmVoteBtn.textContent = 'Confirm Vote';
    }
});
