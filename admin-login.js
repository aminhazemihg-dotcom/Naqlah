// Admin Login JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('adminLoginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        // Clear previous errors
        errorMessage.classList.remove('show');
        errorMessage.textContent = '';

        // Basic validation
        if (!username || !password) {
            showError('يرجى إدخال اسم المستخدم وكلمة المرور');
            return;
        }

        // Disable submit button
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري تسجيل الدخول...';

        try {
            // Try API call first
            const API_BASE_URL = 'http://localhost:3000/api';
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                // Store admin token/session
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminName', data.adminName || data.admin_name || username);
                // Redirect to dashboard
                window.location.href = 'admin-dashboard.html';
                return;
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Invalid username or password');
            }
        } catch (error) {
            // For demo purposes - simulate successful login
            // In production, remove this and use actual API
            console.log('Demo mode: Simulating login', error.message);
            
            // Check for demo credentials
            if ((username === 'admin' && password === 'admin123') || 
                (username === '1' && password === '1')) {
                localStorage.setItem('adminToken', 'demo_token_' + Date.now());
                localStorage.setItem('adminName', username === '1' ? 'Admin User 1' : 'Administrator');
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 500);
            } else {
                showError('اسم المستخدم أو كلمة المرور غير صحيحة');
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'تسجيل الدخول';
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
    }
});
