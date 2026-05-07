// Initialize Demo Users
function initializeDemoUsers() {
    if (!localStorage.getItem('users')) {
        const demoUsers = [
            {
                id: 1,
                username: 'admin',
                password: 'admin123',
                role: 'admin',
                name: 'Admin User'
            },
            {
                id: 2,
                username: 'teacher',
                password: 'teacher123',
                role: 'teacher',
                name: 'Teacher User'
            }
        ];
        localStorage.setItem('users', JSON.stringify(demoUsers));
    }
}

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    initializeDemoUsers();
    
    const loginForm = document.getElementById('loginForm');
    
    // Check if already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'pages/dashboard.html';
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember').checked;
        
        const users = JSON.parse(localStorage.getItem('users'));
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            if (remember) {
                localStorage.setItem('rememberMe', 'true');
            }
            
            // Success animation
            const button = loginForm.querySelector('button[type="submit"]');
            button.textContent = '✓ Login Successful!';
            button.style.background = '#10b981';
            
            setTimeout(() => {
                window.location.href = 'pages/dashboard.html';
            }, 1000);
        } else {
            alert('Invalid username or password!');
            document.getElementById('password').value = '';
        }
    });
});