// Current user state
let currentUser = null;

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const adminNav = document.getElementById('adminNav');
// Newsletter Form Submission
document.querySelector('.newsletter-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = this.querySelector('input').value;
    
    // Simple validation
    if (email && email.includes('@')) {
        // In a real app, you would send this to your server
        alert('Thank you for subscribing to our newsletter!');
        this.querySelector('input').value = '';
        
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'newsletter-success';
        successMsg.textContent = 'Thank you for subscribing!';
        this.appendChild(successMsg);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            successMsg.remove();
        }, 3000);
    } else {
        alert('Please enter a valid email address');
    }
});
// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // First load the UI elements
    loadCategories();
    loadProducts();
    
    // Then setup the modals
    setupModals();
    
    // Then check user state
    updateUIForUser(null);
    
    // Initialize admin panel if needed (this will happen after login)
});

// Update the setupModals function to ensure it works correctly
function setupModals() {
    const loginModal = document.getElementById('loginModal');
    const loginBtn = document.getElementById('loginBtn');
    const closeModalButtons = document.querySelectorAll('.close-modal');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'flex';
        });
    }
    
    // Close modals
    closeModalButtons.forEach(button => {
        button.addEventListener('click', function() {
            loginModal.style.display = 'none';
        });
    });
    
    // Close when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });
}

// Login functionality
function handleLogin(username, password) {
    // Simple authentication (in a real app, this would be server-side)
    if (username === 'admin' && password === '123') {
        return { username: 'admin', role: 'admin' };
    } else if (username === 'user' && password === '123') {
        return { username: 'user', role: 'user' };
    }
    return null;
}

// Login form submission
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const user = handleLogin(username, password);
    if (user) {
        updateUIForUser(user);
        loginModal.style.display = 'none';
        loginError.textContent = '';
    } else {
        loginError.textContent = 'Invalid username or password';
    }
});

// Logout functionality
logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null;
    updateUIForUser(null);
});

function updateUIForUser(user) {
    currentUser = user;
    if (user) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline';
        
        if (user.role === 'admin') {
            adminNav.style.display = 'flex';
            document.getElementById('manageCategoriesBtn').addEventListener('click', () => {
                document.getElementById('categoriesPanel').style.display = 'block';
                document.getElementById('productsPanel').style.display = 'none';
                loadAdminCategories();
            });
            
            document.getElementById('manageProductsBtn').addEventListener('click', () => {
                document.getElementById('productsPanel').style.display = 'block';
                document.getElementById('categoriesPanel').style.display = 'none';
                loadAdminProducts();
            });
        } else {
            adminNav.style.display = 'none';
            document.getElementById('categoriesPanel').style.display = 'none';
            document.getElementById('productsPanel').style.display = 'none';
        }
    } else {
        loginBtn.style.display = 'inline';
        logoutBtn.style.display = 'none';
        adminNav.style.display = 'none';
        document.getElementById('categoriesPanel').style.display = 'none';
        document.getElementById('productsPanel').style.display = 'none';
    }
}