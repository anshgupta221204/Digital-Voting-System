const API_URL = 'http://localhost:5000/api/admin';
const USER_API_URL = 'http://localhost:5000/api/users'; // To reuse fetchElections logic if needed
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'Admin') {
    window.location.href = 'index.html';
}

// DOM Elements
document.getElementById('adminNameDisplay').textContent = `Welcome, ${user.name}`;
const logoutBtn = document.getElementById('logoutBtn');
const createElectionForm = document.getElementById('createElectionForm');
const addCandidateForm = document.getElementById('addCandidateForm');
const resultsContainer = document.getElementById('resultsContainer');
const candidateElectionSelect = document.getElementById('candidateElectionId');

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    await loadInitialData();
}

logoutBtn.addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

async function loadInitialData() {
    try {
        // We use common GET elections endpoint (which returns candidates nested)
        const response = await fetch(`${USER_API_URL}/elections`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to load data');

        const elections = await response.json();
        
        // Populate select dropdown
        candidateElectionSelect.innerHTML = '<option value="" disabled selected>Choose election...</option>' + 
            elections.map(e => `<option value="${e.id}">${e.title}</option>`).join('');

        // Populate results
        renderResults(elections);
    } catch (error) {
        console.error(error);
        resultsContainer.innerHTML = '<div class="alert alert-danger">Error fetching dashboard data.</div>';
    }
}

async function renderResults(elections) {
    if (elections.length === 0) {
        resultsContainer.innerHTML = '<p class="text-center p-5 text-muted">No elections created yet.</p>';
        return;
    }

    resultsContainer.innerHTML = '';

    for (const election of elections) {
        // Fetch results for each election to get vote counts
        const res = await fetch(`${API_URL}/results/${election.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        const results = data.results || [];

        const totalVotesAllCandidates = results.length > 0 ? results.reduce((a, b) => a + parseInt(b.total_votes || 0), 0) : 0;

        const electionDiv = document.createElement('div');
        electionDiv.className = 'mb-5 p-3 rounded bg-white shadow-sm';
        electionDiv.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0">${election.title}</h5>
                <span class="badge bg-secondary">${totalVotesAllCandidates} Total Votes</span>
            </div>
            <div class="list-group list-group-flush">
                ${results.map(cand => {
                    const totalVotesForElection = results.reduce((a, b) => a + parseInt(b.total_votes || 0), 0);
                    const percentage = totalVotesForElection > 0 ? (parseInt(cand.total_votes || 0) / totalVotesForElection) * 100 : 0;
                    return `
                    <div class="list-group-item px-0 border-0">
                        <div class="d-flex justify-content-between mb-1">
                            <span><strong>${cand.candidate_name}</strong> <span class="text-muted small">(${cand.party})</span></span>
                            <span class="fw-bold">${cand.total_votes || 0} votes</span>
                        </div>
                        <div class="progress" style="height: 10px; border-radius: 5px;">
                            <div class="progress-bar bg-primary" role="progressbar" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                `}).join('')}
                ${results.length === 0 ? '<p class="text-muted small">No candidates for this election yet.</p>' : ''}
            </div>
        `;
        resultsContainer.appendChild(electionDiv);
    }
}

// Create Election
createElectionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = createElectionForm.querySelector('button');
    btn.disabled = true;

    const payload = {
        title: document.getElementById('electionTitle').value,
        start_date: document.getElementById('startDate').value,
        end_date: document.getElementById('endDate').value
    };

    try {
        const response = await fetch(`${API_URL}/elections`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert('Election created!');
            createElectionForm.reset();
            loadInitialData(); // Reload UI
        } else {
            const data = await response.json();
            alert(data.message || 'Error creating election');
        }
    } catch (error) {
        alert('Server error.');
    } finally {
        btn.disabled = false;
    }
});

// Add Candidate
addCandidateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = addCandidateForm.querySelector('button');
    btn.disabled = true;

    const payload = {
        election_id: document.getElementById('candidateElectionId').value,
        name: document.getElementById('candidateName').value,
        party: document.getElementById('candidateParty').value
    };

    try {
        const response = await fetch(`${API_URL}/candidates`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert('Candidate added!');
            addCandidateForm.reset();
            loadInitialData(); // Reload UI
        } else {
            const data = await response.json();
            alert(data.message || 'Error adding candidate');
        }
    } catch (error) {
        alert('Server error.');
    } finally {
        btn.disabled = false;
    }
});
