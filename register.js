// User Registration JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    // Password confirmation validation
    confirmPasswordInput.addEventListener('input', function() {
        const password = document.getElementById('password').value;
        const confirmPassword = this.value;
        
        if (password !== confirmPassword && confirmPassword.length > 0) {
            this.setCustomValidity('كلمة المرور غير متطابقة');
        } else {
            this.setCustomValidity('');
        }
    });

    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Clear previous errors
        errorMessage.classList.remove('show');
        errorMessage.textContent = '';

        // Get form values
        const formData = {
            fullName: document.getElementById('fullName').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim(),
            country: document.getElementById('country').value,
            city: document.getElementById('city').value.trim(),
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };

        // Validation
        if (formData.password !== formData.confirmPassword) {
            showError('كلمة المرور غير متطابقة');
            return;
        }

        if (formData.password.length < 6) {
            showError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            return;
        }

        // Disable submit button
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري التسجيل...';

        try {
            // Hash password (in production, this should be done on backend)
            const passwordHash = await hashPassword(formData.password);

            // API call to register user
            const response = await fetch('/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name: formData.fullName,
                    phone_number: formData.phoneNumber,
                    country: formData.country,
                    city: formData.city,
                    password_hash: passwordHash
                })
            });

            if (response.ok) {
                const data = await response.json();
                
                // Store user data temporarily for OTP verification
                sessionStorage.setItem('pendingUser', JSON.stringify({
                    user_id: data.user_id,
                    phone_number: formData.phoneNumber
                }));

                // Redirect to OTP verification
                window.location.href = 'otp-verification.html';
            } else {
                const error = await response.json();
                showError(error.message || 'حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.');
            }
        } catch (error) {
            // Demo mode - simulate successful registration
            console.log('Demo mode: Simulating registration');
            
            // Generate demo user ID
            const demoUserId = Date.now();
            
            // Store in sessionStorage
            sessionStorage.setItem('pendingUser', JSON.stringify({
                user_id: demoUserId,
                phone_number: formData.phoneNumber,
                full_name: formData.fullName
            }));

            // Simulate API delay
            setTimeout(() => {
                window.location.href = 'otp-verification.html';
            }, 500);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'تسجيل';
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
    }

    // Simple password hashing (in production, use proper hashing on backend)
    async function hashPassword(password) {
        // This is a demo implementation
        // In production, password should be hashed on the backend
        return btoa(password).split('').reverse().join('');
    }
});
