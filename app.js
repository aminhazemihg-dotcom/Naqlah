// Main Application JavaScript - Single Page App
const API_BASE_URL = 'http://localhost:3000/api';

// Home Button Function - Go to home page
function goToHome() {
    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    
    // Show wallet section if logged in, otherwise show intro
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (userToken && userId) {
        showWalletLoggedIn();
        loadWalletData();
        loadTransactionHistory();
        loadActiveOperations();
    } else {
        showWallet();
        showDemoWallet();
    }
}

let selectedPackage = null;
let customAmount = null;

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    // Show/hide header elements based on login status
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const logoutLink = document.getElementById('logoutLink');
    const signInLink = document.getElementById('signInLink');
    const aboutLink = document.getElementById('aboutLink');
    const contactLink = document.getElementById('contactLink');
    const sendGiftLink = document.getElementById('sendGiftLink');
    
    if (userToken && userId) {
        // User is logged in - show hamburger, logout, and desktop links
        if (hamburgerMenu) hamburgerMenu.style.display = 'flex';
        if (logoutLink) logoutLink.style.display = 'inline-block';
        if (signInLink) signInLink.style.display = 'none';
        // Desktop links will be shown via CSS media query
        if (aboutLink) aboutLink.style.display = 'none'; // Will be shown on desktop via CSS
        if (contactLink) contactLink.style.display = 'none';
        if (sendGiftLink) sendGiftLink.style.display = 'none';
    } else {
        // User is not logged in - show sign in link only
        if (hamburgerMenu) hamburgerMenu.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
        if (signInLink) signInLink.style.display = 'inline-block';
        if (aboutLink) aboutLink.style.display = 'none';
        if (contactLink) contactLink.style.display = 'none';
        if (sendGiftLink) sendGiftLink.style.display = 'none';
    }
    
    if (userToken && userId) {
        // User is logged in, show wallet with real data
        showWalletLoggedIn();
        loadWalletData();
        loadTransactionHistory();
        loadActiveOperations();
        // Update conversion text based on user's phone
        updateConversionText();
    } else {
        // User is not logged in, show wallet with demo data
        showWallet();
        showDemoWallet();
    }
});

// Show login section
function showLogin() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('signupSection').style.display = 'none';
    document.getElementById('walletSection').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show signup section
function showSignup() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('signupSection').style.display = 'block';
    document.getElementById('walletSection').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show wallet section (not logged in)
function showWallet() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('signupSection').style.display = 'none';
    document.getElementById('walletSection').style.display = 'block';
    document.getElementById('welcomeSection').style.display = 'block';
    
    // Show wallet actions and welcome message (signup/login buttons)
    const walletActions = document.getElementById('walletActions');
    const welcomeMessageCard = document.getElementById('welcomeMessageCard');
    if (walletActions) walletActions.style.display = 'flex';
    if (welcomeMessageCard) welcomeMessageCard.style.display = 'block';
    
    // Hide account and logout links when not logged in
    const accountLink = document.getElementById('accountLink');
    const logoutLink = document.getElementById('logoutLink');
    const aboutLink = document.getElementById('aboutLink');
    const contactLink = document.getElementById('contactLink');
    const sendGiftLink = document.getElementById('sendGiftLink');
    
    if (accountLink) accountLink.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'none';
    if (aboutLink) aboutLink.style.display = 'none';
    if (contactLink) contactLink.style.display = 'none';
    if (sendGiftLink) sendGiftLink.style.display = 'none';
    
    // Hide welcome section when not logged in
    const welcomeSection = document.getElementById('welcomeSection');
    if (welcomeSection) welcomeSection.style.display = 'none';
}

// Show wallet section (logged in)
function showWalletLoggedIn() {
    // Hide login, signup sections
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('signupSection').style.display = 'none';
    
    // Show wallet section
    document.getElementById('walletSection').style.display = 'block';
    document.getElementById('welcomeSection').style.display = 'none';
    
    // Hide wallet actions and welcome message (signup/login buttons)
    const walletActions = document.getElementById('walletActions');
    const welcomeMessageCard = document.getElementById('welcomeMessageCard');
    if (walletActions) walletActions.style.display = 'none';
    if (welcomeMessageCard) welcomeMessageCard.style.display = 'none';
    
    const userName = localStorage.getItem('userName') || 'المستخدم';
    
    // Show account and logout links in header
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const logoutLink = document.getElementById('logoutLink');
    const signInLink = document.getElementById('signInLink');
    const aboutLink = document.getElementById('aboutLink');
    const contactLink = document.getElementById('contactLink');
    const sendGiftLink = document.getElementById('sendGiftLink');
    
    if (hamburgerMenu) hamburgerMenu.style.display = 'flex';
    if (logoutLink) logoutLink.style.display = 'inline-block';
    if (signInLink) signInLink.style.display = 'none';
    // Desktop links will be shown via CSS media query (.desktop-only class)
    if (aboutLink) aboutLink.style.display = 'none'; // Will be shown on desktop via CSS
    if (contactLink) contactLink.style.display = 'none';
    if (sendGiftLink) sendGiftLink.style.display = 'none';
}

// Show demo wallet data
function showDemoWallet() {
    // Set demo points balance
    document.getElementById('pointsBalance').textContent = '500';
    
        // Update conversion text for demo (default to Sudan for demo)
        if (!localStorage.getItem('userPhone')) {
            localStorage.setItem('userPhone', '0912345678'); // Default Sudanese number for demo
        }
        updateConversionText();
    
    // Show demo active operations
    const operationsList = document.getElementById('activeOperationsList');
    if (operationsList) {
        operationsList.innerHTML = `
            <div class="operation-item">
                <div class="operation-icon">⏳</div>
                <div class="operation-info">
                    <h4>طلب استبدال قيد المراجعة</h4>
                    <p class="operation-details">200 نقطة - نقدي</p>
                    <small class="operation-date">منذ ساعتين</small>
                </div>
                <div class="operation-status pending">قيد المراجعة</div>
            </div>
            <div class="operation-item">
                <div class="operation-icon">📦</div>
                <div class="operation-info">
                    <h4>هدية قيد التوصيل</h4>
                    <p class="operation-details">500 نقطة - هدية</p>
                    <small class="operation-date">منذ يوم</small>
                </div>
                <div class="operation-status processing">قيد التوصيل</div>
            </div>
        `;
    }
    
    // Show demo transaction
    displayTransactions([
        {
            transaction_id: 1,
            type: 'bonus',
            amount: 0,
            points: 500,
            description: 'رصيد ترحيبي مجاني - 500 نقطة (5 AED / 5000 SDG)',
            created_at: new Date().toISOString()
        }
    ]);
}

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorMessage = document.getElementById('loginErrorMessage');
    
    errorMessage.classList.remove('show');
    
    if (!identifier || !password) {
        showError(errorMessage, 'يرجى إدخال جميع الحقول');
        return;
    }
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري تسجيل الدخول...';
    
    try {
        // Determine if identifier is email or phone
        const isEmail = identifier.includes('@');
        
        // For now, we'll use phone number login
        // In production, implement proper email/phone detection
        
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                phone_number: identifier,
                password: password
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('userToken', data.token);
            localStorage.setItem('userId', data.user_id);
            localStorage.setItem('userName', data.full_name);
            if (data.phone_number) {
                localStorage.setItem('userPhone', data.phone_number);
            } else {
                // Try to get from identifier if it looks like a phone number
                if (identifier && !identifier.includes('@')) {
                    localStorage.setItem('userPhone', identifier);
                }
            }
            
            showWalletLoggedIn();
            loadWalletData();
            loadTransactionHistory();
            loadActiveOperations();
        } else {
            const error = await response.json();
            showError(errorMessage, error.message || 'اسم المستخدم أو كلمة المرور غير صحيحة');
        }
    } catch (error) {
        // Demo mode - check for specific users
        console.log('Demo mode: Checking credentials', error.message);
        
            // Check for demo user credentials
        if (identifier === '2' && password === '2') {
            localStorage.setItem('userToken', 'demo_token_' + Date.now());
            localStorage.setItem('userId', '2');
            localStorage.setItem('userName', 'User 2');
            localStorage.setItem('userPhone', '2');
            
            showWalletLoggedIn();
            loadWalletData();
            loadTransactionHistory();
            loadActiveOperations();
        } else {
            // Accept any other login in demo mode
            localStorage.setItem('userToken', 'demo_token_' + Date.now());
            localStorage.setItem('userId', '1');
            localStorage.setItem('userName', 'المستخدم');
            // Default to Sudanese number for demo
            if (identifier && !identifier.includes('@')) {
                localStorage.setItem('userPhone', identifier);
            } else {
                localStorage.setItem('userPhone', '0912345678'); // Default Sudanese number
            }
            
            showWalletLoggedIn();
            loadWalletData();
            loadTransactionHistory();
            loadActiveOperations();
        }
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'تسجيل الدخول';
    }
});

// Country-specific data
const countryData = {
    'Sudan': {
        states: [
            'الخرطوم', 'شمال دارفور', 'جنوب دارفور', 'شرق دارفور', 'غرب دارفور', 
            'وسط دارفور', 'شمال كردفان', 'جنوب كردفان', 'النيل الأبيض', 'النيل الأزرق',
            'البحر الأحمر', 'كسلا', 'القضارف', 'سنار', 'النيل', 'الجزيرة', 'الوحدة', 'أعالي النيل'
        ],
        phonePlaceholder: '09xxxxxxxx',
        phoneHint: 'مثال: 0912345678',
        showState: true
    },
    'UAE': {
        states: [
            'أبو ظبي', 'دبي', 'الشارقة', 'عجمان', 'أم القيوين', 'رأس الخيمة', 'الفجيرة'
        ],
        phonePlaceholder: '05xxxxxxxx',
        phoneHint: 'مثال: 0501234567',
        showState: true
    },
    'KSA': {
        states: [
            'الرياض', 'مكة المكرمة', 'المدينة المنورة', 'المنطقة الشرقية', 'القصيم',
            'حائل', 'تبوك', 'الباحة', 'الحدود الشمالية', 'جازان', 'نجران', 'الجوف', 'عسير'
        ],
        phonePlaceholder: '05xxxxxxxx',
        phoneHint: 'مثال: 0501234567',
        showState: true
    },
    'Egypt': {
        states: [
            'القاهرة', 'الإسكندرية', 'الجيزة', 'شبرا الخيمة', 'بورسعيد', 'السويس',
            'طنطا', 'أسيوط', 'الإسماعيلية', 'الأقصر', 'أسوان', 'دمياط', 'المنيا', 'بنها',
            'سوهاج', 'قنا', 'بني سويف', 'كفر الشيخ', 'الفيوم', 'المنصورة', 'دمنهور', 'الزقازيق'
        ],
        phonePlaceholder: '01xxxxxxxxx',
        phoneHint: 'مثال: 01234567890',
        showState: true
    }
};

// Handle country change
function handleCountryChange() {
    const country = document.getElementById('signupCountry').value;
    const phoneInput = document.getElementById('signupPhone');
    const phoneHint = document.getElementById('phoneHint');
    const stateField = document.getElementById('stateField');
    const stateSelect = document.getElementById('signupState');
    const cityInput = document.getElementById('signupCity');
    
    if (!country) {
        // Reset fields
        phoneInput.placeholder = 'أدخل رقم الجوال';
        if (phoneHint) phoneHint.textContent = '';
        stateField.style.display = 'none';
        stateSelect.innerHTML = '<option value="">اختر الولاية/المنطقة</option>';
        cityInput.placeholder = 'أدخل مدينتك';
        cityInput.required = true;
        return;
    }
    
    const data = countryData[country];
    if (!data) return;
    
    // Update phone placeholder and hint
    phoneInput.placeholder = data.phonePlaceholder;
    if (phoneHint) phoneHint.textContent = data.phoneHint;
    
    // Update state field
    if (data.showState) {
        stateField.style.display = 'block';
        stateSelect.innerHTML = '<option value="">اختر ' + (country === 'Sudan' ? 'الولاية' : 'المنطقة') + '</option>';
        data.states.forEach(state => {
            const option = document.createElement('option');
            option.value = state;
            option.textContent = state;
            stateSelect.appendChild(option);
        });
        stateSelect.required = true;
    } else {
        stateField.style.display = 'none';
        stateSelect.required = false;
    }
    
    // Update city placeholder
    cityInput.placeholder = 'أدخل مدينتك';
}

// Signup Form Handler
document.getElementById('signupForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const country = document.getElementById('signupCountry').value;
    const formData = {
        country: country,
        fullName: document.getElementById('signupFullName').value.trim(),
        phoneNumber: document.getElementById('signupPhone').value.trim(),
        email: document.getElementById('signupEmail').value.trim(),
        city: document.getElementById('signupCity').value.trim(),
        state: document.getElementById('signupState').value,
        password: document.getElementById('signupPassword').value,
        confirmPassword: document.getElementById('signupConfirmPassword').value
    };
    
    const errorMessage = document.getElementById('signupErrorMessage');
    errorMessage.classList.remove('show');
    
    // Validation
    if (!formData.country) {
        showError(errorMessage, 'يرجى اختيار البلد');
        return;
    }
    
    if (formData.password !== formData.confirmPassword) {
        showError(errorMessage, 'كلمة المرور غير متطابقة');
        return;
    }
    
    if (formData.password.length < 6) {
        showError(errorMessage, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }
    
    const submitBtn = this.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري التسجيل...';
    
    try {
        // Build city string
        let cityString = formData.city;
        if (formData.state) {
            cityString += ', ' + formData.state;
        }
        
        const response = await fetch(`${API_BASE_URL}/users/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                full_name: formData.fullName,
                phone_number: formData.phoneNumber,
                country: formData.country,
                city: cityString,
                email: formData.email || null,
                password_hash: formData.password
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            sessionStorage.setItem('pendingUser', JSON.stringify({
                user_id: data.user_id,
                phone_number: formData.phoneNumber,
                full_name: formData.fullName,
                country: formData.country
            }));
            
            // Redirect to OTP verification
            window.location.href = 'otp-verification.html';
        } else {
            const error = await response.json();
            showError(errorMessage, error.message || 'حدث خطأ أثناء التسجيل');
        }
    } catch (error) {
        // Demo mode
        console.log('Demo mode: Simulating registration');
        const demoUserId = Date.now();
        sessionStorage.setItem('pendingUser', JSON.stringify({
            user_id: demoUserId,
            phone_number: formData.phoneNumber,
            full_name: formData.fullName,
            country: formData.country
        }));
        
        setTimeout(() => {
            window.location.href = 'otp-verification.html';
        }, 500);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'إنشاء حساب';
    }
});

// Load wallet data
async function loadWalletData() {
    const userId = localStorage.getItem('userId');
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/wallet`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            updateWalletDisplay(data);
            loadActiveOperations();
        } else {
            // Demo data
            updateWalletDisplay({
                wallet_balance: 500.00,
                wallet_pending: 0.00,
                wallet_bonus: 0.00
            });
        }
    } catch (error) {
        // Demo data
        updateWalletDisplay({
            wallet_balance: 500.00,
            wallet_pending: 0.00,
            wallet_bonus: 0.00
        });
    }
}

// Load active operations
async function loadActiveOperations() {
    const userId = localStorage.getItem('userId');
    const operationsList = document.getElementById('activeOperationsList');
    
    if (!operationsList) return;
    
    try {
        // Fetch active redeem requests
        const response = await fetch(`${API_BASE_URL}/users/${userId}/redeem-requests?status=pending`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayActiveOperations(data.requests || []);
        } else {
            // Demo operations
            displayActiveOperations([
                {
                    redeem_id: 1,
                    points_used: 200,
                    redeem_type: 'cash',
                    status: 'pending',
                    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
                },
                {
                    redeem_id: 2,
                    points_used: 500,
                    redeem_type: 'gift',
                    status: 'approved',
                    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
                }
            ]);
        }
    } catch (error) {
        // Demo operations
        displayActiveOperations([
            {
                redeem_id: 1,
                points_used: 200,
                redeem_type: 'cash',
                status: 'pending',
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            }
        ]);
    }
}

// Display active operations
function displayActiveOperations(operations) {
    const operationsList = document.getElementById('activeOperationsList');
    
    if (!operations || operations.length === 0) {
        operationsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 20px;">لا توجد عمليات جارية</p>';
        return;
    }
    
    const typeLabels = {
        'cash': 'نقدي',
        'gift': 'هدية',
        'credit': 'رصيد',
        'transfer': 'تحويل'
    };
    
    const statusLabels = {
        'pending': { text: 'قيد المراجعة', class: 'pending', icon: '⏳' },
        'approved': { text: 'قيد التوصيل', class: 'processing', icon: '📦' },
        'rejected': { text: 'مرفوض', class: 'rejected', icon: '❌' }
    };
    
    operationsList.innerHTML = operations.map(op => {
        const status = statusLabels[op.status] || { text: op.status, class: 'pending', icon: '⏳' };
        const typeLabel = typeLabels[op.redeem_type] || op.redeem_type;
        const timeAgo = getTimeAgo(op.created_at);
        
        return `
            <div class="operation-item">
                <div class="operation-icon">${status.icon}</div>
                <div class="operation-info">
                    <h4>طلب استبدال ${op.status === 'approved' ? 'قيد التوصيل' : 'قيد المراجعة'}</h4>
                    <p class="operation-details">${op.points_used} نقطة - ${typeLabel}</p>
                    <small class="operation-date">${timeAgo}</small>
                </div>
                <div class="operation-status ${status.class}">${status.text}</div>
            </div>
        `;
    }).join('');
}

// Get time ago
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) {
        return `منذ ${diffMins} دقيقة`;
    } else if (diffHours < 24) {
        return `منذ ${diffHours} ساعة`;
    } else {
        return `منذ ${diffDays} يوم`;
    }
}

// Update wallet display
function updateWalletDisplay(data) {
    // Convert wallet balance to points (1 SDG = 1 SNGP)
    const points = Math.floor(data.wallet_balance || 0);
    document.getElementById('pointsBalance').textContent = points.toLocaleString();
    
    // Update conversion text based on user's phone number
    updateConversionText();
}

// Update conversion text based on phone number
function updateConversionText() {
    const userPhone = localStorage.getItem('userPhone');
    const conversionText = document.getElementById('conversionText');
    
    if (!conversionText) return;
    
    // Check if phone number is Sudanese (starts with 09, +249, or 249)
    const isSudaneseNumber = userPhone && (
        userPhone.startsWith('09') || 
        userPhone.startsWith('+249') || 
        userPhone.startsWith('249') ||
        /^09\d{8}$/.test(userPhone) // Sudanese format: 09xxxxxxxx
    );
    
    if (isSudaneseNumber) {
        conversionText.textContent = 'النقطة بتساوي 10 جنية تقريبا';
    } else {
        conversionText.textContent = 'النقطة بتساوي 1 فلس';
    }
}

// Load transaction history
async function loadTransactionHistory() {
    const userId = localStorage.getItem('userId');
    const transactionList = document.getElementById('transactionList');
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/transactions`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayTransactions(data.transactions || []);
        } else {
            displayTransactions([
                {
                    transaction_id: 1,
                    type: 'bonus',
                    amount: 0,
                    points: 500,
                    description: 'نقاط تجريبية - ترحيب',
                    created_at: new Date().toISOString()
                }
            ]);
        }
    } catch (error) {
        transactionList.innerHTML = '<p class="no-transactions">لا توجد معاملات بعد</p>';
    }
}

// Display transactions
function displayTransactions(transactions) {
    const transactionList = document.getElementById('transactionList');
    
    if (!transactions || transactions.length === 0) {
        transactionList.innerHTML = '<p class="no-transactions">لا توجد معاملات بعد</p>';
        return;
    }
    
    transactionList.innerHTML = transactions.map(trans => {
        const typeLabels = {
            'purchase': 'شراء',
            'bonus': 'مكافأة',
            'admin_adjustment': 'تعديل إداري',
            'redeem': 'استبدال'
        };
        
        const typeLabel = typeLabels[trans.type] || trans.type;
        const amount = trans.amount || 0;
        const points = trans.points || 0;
        const isPositive = trans.type === 'bonus' || trans.type === 'purchase';
        
        return `
            <div class="transaction-item">
                <div>
                    <strong>${typeLabel}</strong>
                    <p style="margin: 5px 0; color: var(--text-secondary); font-size: 0.85rem;">${trans.description || 'N/A'}</p>
                    <small style="color: var(--text-secondary);">${formatDate(trans.created_at)}</small>
                </div>
                <div style="font-weight: 700; color: ${isPositive ? 'var(--secondary-color)' : 'var(--primary-color)'};">
                    ${isPositive ? '+' : ''}${points > 0 ? points + ' نقطة' : formatCurrency(amount) + ' جنيه'}
                </div>
            </div>
        `;
    }).join('');
}

// Buy Points Modal Functions
function openBuyPointsModal() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        // User is not logged in - show message and redirect to login
        alert('يرجى تسجيل الدخول أولاً');
        scrollToLogin();
        return;
    }
    
    // User is logged in - proceed with modal
    const modal = document.getElementById('buyPointsModal');
    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    selectedPackage = null;
    customAmount = null;
    document.getElementById('customAmount').value = '';
    document.getElementById('selectedPackageInfo').classList.remove('show');
}

function closeBuyPointsModal() {
    const modal = document.getElementById('buyPointsModal');
    modal.style.display = 'none';
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    selectedPackage = null;
    customAmount = null;
}

function selectPackage(points) {
    document.querySelectorAll('.package-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    selectedPackage = points;
    customAmount = null;
    document.getElementById('customAmount').value = '';
    
    const bonus = calculateBonus(points);
    const info = document.getElementById('selectedPackageInfo');
    info.innerHTML = `
        <strong>الباقة المختارة:</strong><br>
        ${points} نقطة + ${bonus} نقطة مكافأة = ${points + bonus} نقطة إجمالي<br>
        السعر: ${points} جنيه
    `;
    info.classList.add('show');
}

// Handle custom amount
document.getElementById('customAmount')?.addEventListener('input', function() {
    if (this.value) {
        document.querySelectorAll('.package-card').forEach(card => {
            card.classList.remove('selected');
        });
        selectedPackage = null;
        customAmount = parseFloat(this.value);
        
        const bonus = calculateBonus(customAmount);
        const info = document.getElementById('selectedPackageInfo');
        info.innerHTML = `
            <strong>المبلغ المخصص:</strong><br>
            ${customAmount} نقطة + ${bonus} نقطة مكافأة = ${customAmount + bonus} نقطة إجمالي<br>
            السعر: ${customAmount} جنيه
        `;
        info.classList.add('show');
    } else {
        document.getElementById('selectedPackageInfo').classList.remove('show');
    }
});

function calculateBonus(points) {
    if (points >= 500) return 100;
    if (points >= 200) return 35;
    if (points >= 100) return 15;
    if (points >= 50) return 5;
    return Math.floor(points * 0.1);
}

async function processPurchase() {
    const userId = localStorage.getItem('userId');
    let points, amount, bonus;
    
    if (selectedPackage) {
        points = selectedPackage;
        amount = selectedPackage;
        bonus = calculateBonus(points);
    } else if (customAmount && customAmount >= 10) {
        points = customAmount;
        amount = customAmount;
        bonus = calculateBonus(customAmount);
    } else {
        alert('يرجى اختيار باقة أو إدخال مبلغ صحيح (الحد الأدنى 10 جنيه)');
        return;
    }
    
    if (!confirm(`هل تريد شراء ${points} نقطة + ${bonus} نقطة مكافأة = ${points + bonus} نقطة إجمالي بمبلغ ${amount} جنيه؟`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/purchase-points`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            },
            body: JSON.stringify({
                user_id: userId,
                points: points,
                amount: amount,
                bonus: bonus,
                payment_method: 'credit_card'
            })
        });
        
        if (response.ok) {
            alert('تم شراء النقاط بنجاح!');
            closeBuyPointsModal();
            loadWalletData();
            loadTransactionHistory();
        } else {
            const error = await response.json();
            alert(error.message || 'فشل عملية الشراء');
        }
    } catch (error) {
        // Demo mode
        console.log('Demo: Processing purchase');
        alert('تم شراء النقاط بنجاح!');
        closeBuyPointsModal();
        loadWalletData();
        loadTransactionHistory();
    }
}

// Convert Points
function convertPoints() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        // User is not logged in - show message and redirect to login
        alert('يرجى تسجيل الدخول أولاً');
        scrollToLogin();
        return;
    }
    
    // User is logged in - proceed with conversion
    alert('قريباً: ستتمكن من تحويل النقاط إلى رصيد محفظة');
    // TODO: Implement points to wallet balance conversion
}

// Withdraw Points
function withdrawPoints() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        // User is not logged in - show message and redirect to login
        alert('يرجى تسجيل الدخول أولاً');
        scrollToLogin();
        return;
    }
    
    // User is logged in - proceed to redeem page
    window.location.href = 'redeem-request.html';
}

// Logout function
function logout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        // Clear all user data
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        localStorage.removeItem('userPhone');
        
        // Hide header elements
        const hamburgerMenu = document.getElementById('hamburgerMenu');
        const logoutLink = document.getElementById('logoutLink');
        const signInLink = document.getElementById('signInLink');
        const aboutLink = document.getElementById('aboutLink');
        const contactLink = document.getElementById('contactLink');
        const sendGiftLink = document.getElementById('sendGiftLink');
        
        if (hamburgerMenu) hamburgerMenu.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
        if (signInLink) signInLink.style.display = 'inline-block';
        if (aboutLink) aboutLink.style.display = 'none';
        if (contactLink) contactLink.style.display = 'none';
        if (sendGiftLink) sendGiftLink.style.display = 'none';
        
        // Close sidebar if open
        closeSidebar();
        
        // Show wallet with demo data
        showWallet();
        showDemoWallet();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Sidebar Menu Functions
function toggleSidebar() {
    const sidebar = document.getElementById('sidebarMenu');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerMenu');
    
    if (sidebar && overlay && hamburger) {
        const isActive = sidebar.classList.contains('active');
        
        if (isActive) {
            closeSidebar();
        } else {
            openSidebar();
        }
    }
}

function openSidebar() {
    const sidebar = document.getElementById('sidebarMenu');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerMenu');
    
    if (sidebar && overlay && hamburger) {
        sidebar.classList.add('active');
        overlay.classList.add('active');
        hamburger.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebarMenu');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerMenu');
    
    if (sidebar && overlay && hamburger) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        hamburger.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// Show About Modal
function showAbout() {
    alert('من نحن\n\nنقلة في الهدايا هي منصة رائدة لإرسال الهدايا لأي مكان في السودان. نحن نقدم خدمة سريعة وموثوقة لتوصيل الهدايا مع رصيد مجاني للمستخدمين الجدد.');
}

// Show Contact Modal
function showContact() {
    alert('تواصل معنا\n\nالبريد الإلكتروني: info@naqlahgift.com\nالهاتف: +249-XXX-XXXX\nالعنوان: السودان\n\nساعات العمل: من السبت إلى الخميس، من 9 صباحاً إلى 5 مساءً');
}

// Scroll to login section
function scrollToLogin() {
    const loginSection = document.getElementById('loginSection');
    if (loginSection) {
        loginSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const buyPointsModal = document.getElementById('buyPointsModal');
    const makeGiftModal = document.getElementById('makeGiftModal');
    if (event.target === buyPointsModal) {
        closeBuyPointsModal();
    }
    if (event.target === makeGiftModal) {
        closeMakeGiftModal();
    }
}

// Close modal on Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeBuyPointsModal();
        closeMakeGiftModal();
    }
});

// Utility functions
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Make Gift Modal Functions
function openMakeGiftModal() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        // User is not logged in - show message and redirect to login
        alert('يرجى تسجيل الدخول أولاً');
        scrollToLogin();
        return;
    }
    
    // User is logged in - proceed with modal
    const modal = document.getElementById('makeGiftModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeMakeGiftModal() {
    const modal = document.getElementById('makeGiftModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        // Reset form
        const form = document.getElementById('makeGiftForm');
        if (form) {
            form.reset();
            // Reset selected gift type cards
            document.querySelectorAll('.gift-type-card').forEach(card => {
                card.classList.remove('selected');
            });
        }
    }
}

function selectGiftType(type) {
    // Remove selected class from all cards
    document.querySelectorAll('.gift-type-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selected class to clicked card
    const card = event.currentTarget;
    card.classList.add('selected');
    
    // Check the radio button
    const radio = card.querySelector('input[type="radio"]');
    if (radio) {
        radio.checked = true;
    }
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const locationInput = document.getElementById('beneficiaryLocation');
                if (locationInput) {
                    locationInput.value = `${lat}, ${lng}`;
                    // Optionally, you can reverse geocode to get address
                    // For now, we'll just show coordinates
                }
            },
            function(error) {
                alert('تعذر الحصول على الموقع. يرجى إدخال الموقع يدوياً.');
                console.error('Geolocation error:', error);
            }
        );
    } else {
        alert('المتصفح لا يدعم تحديد الموقع. يرجى إدخال الموقع يدوياً.');
    }
}

function handleGiftFormSubmit(event) {
    event.preventDefault();
    proceedGift();
}

function proceedGift() {
    const form = document.getElementById('makeGiftForm');
    if (!form) {
        return;
    }
    
    // Get form data
    const formData = {
        beneficiaryName: document.getElementById('beneficiaryName').value.trim(),
        beneficiaryPhone: document.getElementById('beneficiaryPhone').value.trim(),
        beneficiaryState: document.getElementById('beneficiaryState').value,
        beneficiaryAddress: document.getElementById('beneficiaryAddress').value.trim(),
        giftType: document.querySelector('input[name="giftType"]:checked')?.value
    };
    
    // Validate required fields
    if (!formData.beneficiaryName || !formData.beneficiaryPhone || !formData.beneficiaryState || !formData.beneficiaryAddress || !formData.giftType) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    // Validate phone number format (Sudan phone numbers)
    const phoneRegex = /^09\d{8}$/;
    if (!phoneRegex.test(formData.beneficiaryPhone)) {
        alert('يرجى إدخال رقم هاتف صحيح (09xxxxxxxx)');
        return;
    }
    
    console.log('Gift form data:', formData);
    
    // Here you can:
    // 1. Save to localStorage/sessionStorage
    // 2. Send to backend API
    // 3. Redirect to next step (e.g., select gift amount, confirm, etc.)
    
    // Get state name for display
    const stateSelect = document.getElementById('beneficiaryState');
    const stateName = stateSelect.options[stateSelect.selectedIndex].text;
    
    // For now, we'll show an alert and close the modal
    alert(`تم حفظ بيانات الهدية:\nالاسم: ${formData.beneficiaryName}\nالهاتف: ${formData.beneficiaryPhone}\nالولاية: ${stateName}\nالنوع: ${formData.giftType}`);
    
    // Close modal
    closeMakeGiftModal();
    
    // TODO: Redirect to next step (e.g., select points amount, confirm order, etc.)
    // window.location.href = 'redeem-request.html';
}
