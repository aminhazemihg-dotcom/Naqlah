// Wallet JavaScript
let selectedPackage = null;
let customAmount = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        window.location.href = 'index.html';
        return;
    }

    // Display user name
    const userName = localStorage.getItem('userName') || 'المستخدم';
    document.getElementById('userName').textContent = `مرحباً، ${userName}`;

    // Load wallet data
    loadWalletData();
    loadTransactionHistory();
});

// Load wallet data
async function loadWalletData() {
    const userId = localStorage.getItem('userId');
    
    try {
        const response = await fetch(`/api/users/${userId}/wallet`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });

        if (response.ok) {
            const data = await response.json();
            updateWalletDisplay(data);
        } else {
            // Demo data
            updateWalletDisplay({
                wallet_balance: 5000.00,
                wallet_pending: 0.00,
                wallet_bonus: 0.00
            });
        }
    } catch (error) {
        // Demo data
        updateWalletDisplay({
            wallet_balance: 5000.00,
            wallet_pending: 0.00,
            wallet_bonus: 0.00
        });
    }
}

// Update wallet display
function updateWalletDisplay(data) {
    document.getElementById('walletBalance').textContent = formatCurrency(data.wallet_balance || 0);
    document.getElementById('walletPending').textContent = formatCurrency(data.wallet_pending || 0);
    document.getElementById('walletBonus').textContent = formatCurrency(data.wallet_bonus || 0);
}

// Load transaction history
async function loadTransactionHistory() {
    const userId = localStorage.getItem('userId');
    const transactionList = document.getElementById('transactionList');

    try {
        const response = await fetch(`/api/users/${userId}/transactions`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });

        if (response.ok) {
            const transactions = await response.json();
            displayTransactions(transactions);
        } else {
            // Demo transactions
            displayTransactions([
                {
                    transaction_id: 1,
                    type: 'bonus',
                    amount: 0,
                    points: 5000,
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
                <div style="font-weight: 700; color: ${isPositive ? 'var(--success-color)' : 'var(--primary-color)'};">
                    ${isPositive ? '+' : ''}${points > 0 ? points + ' نقطة' : formatCurrency(amount) + ' ريال'}
                </div>
            </div>
        `;
    }).join('');
}

// Open buy points modal
function openBuyPointsModal() {
    document.getElementById('buyPointsModal').style.display = 'block';
    selectedPackage = null;
    customAmount = null;
    document.getElementById('customAmount').value = '';
    document.getElementById('selectedPackageInfo').classList.remove('show');
    document.getElementById('selectedPackageInfo').innerHTML = '';
}

// Close buy points modal
function closeBuyPointsModal() {
    document.getElementById('buyPointsModal').style.display = 'none';
    selectedPackage = null;
    customAmount = null;
}

// Select package
function selectPackage(points) {
    // Remove previous selection
    document.querySelectorAll('.package-card').forEach(card => {
        card.classList.remove('selected');
    });

    // Add selection to clicked card
    event.currentTarget.classList.add('selected');
    selectedPackage = points;
    customAmount = null;
    document.getElementById('customAmount').value = '';

    // Show package info
    const bonus = calculateBonus(points);
    const info = document.getElementById('selectedPackageInfo');
    info.innerHTML = `
        <strong>الباقة المختارة:</strong><br>
        ${points} نقطة + ${bonus} نقطة مكافأة = ${points + bonus} نقطة إجمالي<br>
        السعر: ${points} ريال
    `;
    info.classList.add('show');
}

// Calculate bonus based on points
function calculateBonus(points) {
    if (points >= 500) return 100;
    if (points >= 200) return 35;
    if (points >= 100) return 15;
    if (points >= 50) return 5;
    return Math.floor(points * 0.1); // 10% bonus for custom amounts
}

// Handle custom amount input
document.addEventListener('DOMContentLoaded', function() {
    const customAmountInput = document.getElementById('customAmount');
    if (customAmountInput) {
        customAmountInput.addEventListener('input', function() {
            if (this.value) {
                // Remove package selection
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
                    السعر: ${customAmount} ريال
                `;
                info.classList.add('show');
            } else {
                document.getElementById('selectedPackageInfo').classList.remove('show');
            }
        });
    }
});

// Process purchase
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
        alert('يرجى اختيار باقة أو إدخال مبلغ صحيح (الحد الأدنى 10 ريال)');
        return;
    }

    if (!confirm(`هل تريد شراء ${points} نقطة + ${bonus} نقطة مكافأة = ${points + bonus} نقطة إجمالي بمبلغ ${amount} ريال؟`)) {
        return;
    }

    try {
        // Process purchase
        const response = await fetch('/api/users/purchase-points', {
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
                payment_method: 'credit_card' // In production, get from payment gateway
            })
        });

        if (response.ok) {
            // Log transaction
            await logTransaction({
                user_id: userId,
                type: 'purchase',
                points: points,
                amount: amount,
                payment_method: 'credit_card',
                status: 'completed',
                description: `شراء ${points} نقطة`
            });

            // Log bonus transaction
            if (bonus > 0) {
                await logTransaction({
                    user_id: userId,
                    type: 'bonus',
                    points: bonus,
                    amount: 0,
                    payment_method: 'bonus',
                    status: 'completed',
                    description: `مكافأة شراء ${points} نقطة`
                });
            }

            alert('تم شراء النقاط بنجاح!');
            closeBuyPointsModal();
            loadWalletData();
            loadTransactionHistory();
        } else {
            const error = await response.json();
            alert(error.message || 'فشل عملية الشراء. يرجى المحاولة مرة أخرى.');
        }
    } catch (error) {
        // Demo mode
        console.log('Demo: Processing purchase');
        
        // Log transactions
        await logTransaction({
            user_id: userId,
            type: 'purchase',
            points: points,
            amount: amount,
            payment_method: 'credit_card',
            status: 'completed',
            description: `شراء ${points} نقطة`
        });

        if (bonus > 0) {
            await logTransaction({
                user_id: userId,
                type: 'bonus',
                points: bonus,
                amount: 0,
                payment_method: 'bonus',
                status: 'completed',
                description: `مكافأة شراء ${points} نقطة`
            });
        }

        alert('تم شراء النقاط بنجاح!');
        closeBuyPointsModal();
        loadWalletData();
        loadTransactionHistory();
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

// Logout
function logout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        window.location.href = 'index.html';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('buyPointsModal');
    if (event.target === modal) {
        closeBuyPointsModal();
    }
}

// Utility functions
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
