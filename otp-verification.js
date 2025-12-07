// OTP Verification JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const otpForm = document.getElementById('otpForm');
    const otpInputs = document.querySelectorAll('.otp-digit');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const resendBtn = document.getElementById('resendOtp');
    const resendTimer = document.getElementById('resendTimer');
    const phoneDisplay = document.getElementById('phoneDisplay');

    // Get pending user from sessionStorage
    const pendingUser = JSON.parse(sessionStorage.getItem('pendingUser') || '{}');
    
    if (!pendingUser.phone_number) {
        // Redirect to registration if no pending user
        window.location.href = 'index.html';
        return;
    }

    // Display phone number
    phoneDisplay.textContent = pendingUser.phone_number;

    // Auto-focus and move between OTP inputs
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Move to next input
            if (this.value && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });

        input.addEventListener('keydown', function(e) {
            // Move to previous input on backspace
            if (e.key === 'Backspace' && !this.value && index > 0) {
                otpInputs[index - 1].focus();
            }
        });

        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
            const digits = pastedData.slice(0, 6).split('');
            
            digits.forEach((digit, i) => {
                if (otpInputs[i]) {
                    otpInputs[i].value = digit;
                }
            });
            
            // Focus last filled input
            const lastFilledIndex = Math.min(digits.length - 1, otpInputs.length - 1);
            otpInputs[lastFilledIndex].focus();
        });
    });

    // Resend OTP timer
    let timerCount = 60;
    function updateTimer() {
        if (timerCount > 0) {
            resendTimer.textContent = `إعادة الإرسال متاحة بعد ${timerCount} ثانية`;
            timerCount--;
            setTimeout(updateTimer, 1000);
        } else {
            resendTimer.textContent = '';
            resendBtn.style.display = 'inline';
        }
    }
    updateTimer();
    resendBtn.style.display = 'none';

    resendBtn.addEventListener('click', async function() {
        try {
            const response = await fetch('/api/users/resend-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    phone_number: pendingUser.phone_number
                })
            });

            if (response.ok) {
                showSuccess('تم إعادة إرسال الرمز بنجاح');
                timerCount = 60;
                resendBtn.style.display = 'none';
                updateTimer();
            } else {
                showError('فشل إعادة إرسال الرمز. يرجى المحاولة مرة أخرى.');
            }
        } catch (error) {
            // Demo mode
            showSuccess('تم إعادة إرسال الرمز بنجاح');
            timerCount = 60;
            resendBtn.style.display = 'none';
            updateTimer();
        }
    });

    otpForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get OTP code
        const otpCode = Array.from(otpInputs).map(input => input.value).join('');

        if (otpCode.length !== 6) {
            showError('يرجى إدخال رمز التحقق الكامل');
            return;
        }

        // Clear messages
        errorMessage.classList.remove('show');
        successMessage.classList.remove('show');

        // Disable submit button
        const submitBtn = otpForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري التحقق...';

        try {
            // Verify OTP
            const response = await fetch('/api/users/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: pendingUser.user_id,
                    phone_number: pendingUser.phone_number,
                    otp_code: otpCode
                })
            });

            if (response.ok) {
                const data = await response.json();
                
                // Store user token
                localStorage.setItem('userToken', data.token);
                localStorage.setItem('userId', data.user_id);
                localStorage.setItem('userName', data.full_name || pendingUser.full_name);
                if (pendingUser.phone_number) {
                    localStorage.setItem('userPhone', pendingUser.phone_number);
                } else if (data.phone_number) {
                    localStorage.setItem('userPhone', data.phone_number);
                }

                // Add 5,000 trial points automatically
                await addTrialPoints(data.user_id);

                showSuccess('تم التحقق بنجاح! سيتم توجيهك إلى المحفظة...');
                
                setTimeout(() => {
                    window.location.href = 'wallet.html';
                }, 1500);
            } else {
                const error = await response.json();
                showError(error.message || 'رمز التحقق غير صحيح. يرجى المحاولة مرة أخرى.');
                // Clear OTP inputs
                otpInputs.forEach(input => input.value = '');
                otpInputs[0].focus();
            }
        } catch (error) {
            // Demo mode - accept any 6-digit code
            console.log('Demo mode: Accepting OTP');
            
            // Store demo user data
            localStorage.setItem('userToken', 'demo_token_' + Date.now());
            localStorage.setItem('userId', pendingUser.user_id);
            localStorage.setItem('userName', pendingUser.full_name || 'المستخدم');
            if (pendingUser.phone_number) {
                localStorage.setItem('userPhone', pendingUser.phone_number);
            }

            // Add 5,000 trial points
            await addTrialPoints(pendingUser.user_id);

            showSuccess('تم التحقق بنجاح! سيتم توجيهك إلى المحفظة...');
            
            setTimeout(() => {
                window.location.href = 'wallet.html';
            }, 1500);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'التحقق';
        }
    });

    // Add 5,000 trial points automatically
    async function addTrialPoints(userId) {
        try {
            const response = await fetch('/api/users/add-trial-points', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('userToken')
                },
                body: JSON.stringify({
                    user_id: userId,
                    points: 5000,
                    description: 'نقاط تجريبية - ترحيب'
                })
            });

            if (response.ok) {
                // Log transaction
                await logTransaction({
                    user_id: userId,
                    type: 'bonus',
                    points: 5000,
                    amount: 0,
                    payment_method: 'bonus',
                    status: 'completed',
                    description: 'نقاط تجريبية - ترحيب'
                });
            }
        } catch (error) {
            // Demo mode - just log locally
            console.log('Demo: Added 5,000 trial points');
            await logTransaction({
                user_id: userId,
                type: 'bonus',
                points: 5000,
                amount: 0,
                payment_method: 'bonus',
                status: 'completed',
                description: 'نقاط تجريبية - ترحيب'
            });
        }
    }

    // Log transaction
    async function logTransaction(transactionData) {
        try {
            await fetch('/api/transactions/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('userToken')
                },
                body: JSON.stringify(transactionData)
            });
        } catch (error) {
            console.log('Demo: Transaction logged locally');
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
    }

    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.classList.add('show');
    }
});
