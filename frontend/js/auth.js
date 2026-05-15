const API_URL = 'http://localhost:5000/api/auth';

// DOM Elements
const loginCard = document.getElementById('loginCard');
const registerCard = document.getElementById('registerCard');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

const loginAlert = document.getElementById('loginAlert');
const registerAlert = document.getElementById('registerAlert');
const registerSuccessAlert = document.getElementById('registerSuccessAlert');

// Toggle between Login and Register cards
showRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginCard.classList.add('d-none');
    registerCard.classList.remove('d-none');
});

showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerCard.classList.add('d-none');
    loginCard.classList.remove('d-none');
});

// Handle Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginAlert.classList.add('d-none');

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ name: data.name, role: data.role }));
            
            // Redirect based on role
            if (data.role === 'Admin') {
                window.location.href = 'admin-dashboard.html';
            } else {
                window.location.href = 'user-dashboard.html';
            }
        } else {
            loginAlert.textContent = data.message || 'Login failed';
            loginAlert.classList.remove('d-none');
        }
    } catch (error) {
        loginAlert.textContent = 'Something went wrong. Please try again later.';
        loginAlert.classList.remove('d-none');
    }
});

// Handle Registration
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerAlert.classList.add('d-none');
    registerSuccessAlert.classList.add('d-none');

    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    try {
        const response = await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role })
        });

        const data = await response.json();

        if (response.ok) {
            registerSuccessAlert.classList.remove('d-none');
            registerForm.reset();
            setTimeout(() => {
                showLogin.click();
            }, 2000);
        } else {
            registerAlert.textContent = data.message || 'Registration failed';
            registerAlert.classList.remove('d-none');
        }
    } catch (error) {
        registerAlert.textContent = 'Something went wrong. Please try again later.';
        registerAlert.classList.remove('d-none');
    }
});
