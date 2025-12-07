// Admin Transactions JavaScript
let allTransactions = [];
let sortColumn = null;
let sortDirection = 'asc';

// Check admin authentication
document.addEventListener('DOMContentLoaded', function() {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
        window.location.href = 'admin-login.html';
        return;
    }

    const adminName = localStorage.getItem('adminName') || 'Admin';
    document.getElementById('adminName').textContent = adminName;

    loadTransactions();
    loadStats();

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', function() {
        applyFilters();
    });
});

// Load all transactions
async function loadTransactions() {
    try {
        // Simulate API call - Replace with actual API endpoint
        const response = await fetch('/api/admin/transactions', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            allTransactions = await response.json();
            displayTransactions(allTransactions);
        } else {
            // Demo data for development
            allTransactions = getDemoTransactions();
            displayTransactions(allTransactions);
        }
    } catch (error) {
        console.log('Using demo data');
        allTransactions = getDemoTransactions();
        displayTransactions(allTransactions);
    }
}

// Demo transactions data (for development)
function getDemoTransactions() {
    return [
        {
            transaction_id: 1001,
            user_id: 1,
            type: 'purchase',
            points: 100.00,
            amount: 100.00,
            payment_method: 'credit_card',
            status: 'completed',
            created_at: '2024-02-15 10:30:00',
            description: 'Points purchase'
        },
        {
            transaction_id: 1002,
            user_id: 1,
            type: 'bonus',
            points: 15.00,
            amount: 0.00,
            payment_method: 'bonus',
            status: 'completed',
            created_at: '2024-02-15 10:30:00',
            description: 'Welcome bonus'
        },
        {
            transaction_id: 1003,
            user_id: 2,
            type: 'purchase',
            points: 200.00,
            amount: 200.00,
            payment_method: 'bank_transfer',
            status: 'pending',
            created_at: '2024-02-16 14:20:00',
            description: 'Points purchase'
        },
        {
            transaction_id: 1004,
            user_id: 2,
            type: 'admin_adjustment',
            points: 50.00,
            amount: 0.00,
            payment_method: 'admin',
            status: 'completed',
            created_at: '2024-02-17 09:15:00',
            description: 'Admin adjustment'
        },
        {
            transaction_id: 1005,
            user_id: 3,
            type: 'purchase',
            points: 500.00,
            amount: 500.00,
            payment_method: 'debit_card',
            status: 'completed',
            created_at: '2024-02-18 16:45:00',
            description: 'Points purchase'
        },
        {
            transaction_id: 1006,
            user_id: 3,
            type: 'bonus',
            points: 100.00,
            amount: 0.00,
            payment_method: 'bonus',
            status: 'completed',
            created_at: '2024-02-18 16:45:00',
            description: 'Purchase bonus'
        },
        {
            transaction_id: 1007,
            user_id: 1,
            type: 'purchase',
            points: 50.00,
            amount: 50.00,
            payment_method: 'wallet',
            status: 'failed',
            created_at: '2024-02-19 11:20:00',
            description: 'Points purchase - insufficient funds'
        }
    ];
}

// Display transactions in table
function displayTransactions(transactions) {
    const tbody = document.getElementById('transactionsTableBody');
    const transactionCount = document.getElementById('transactionCount');
    
    transactionCount.textContent = `${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}`;

    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No transactions found</td></tr>';
        return;
    }

    tbody.innerHTML = transactions.map(trans => `
        <tr onclick="viewTransaction(${trans.transaction_id})" style="cursor: pointer;">
            <td><strong>#${trans.transaction_id}</strong></td>
            <td><strong>#${trans.user_id}</strong></td>
            <td><span class="type-badge type-${trans.type}">${formatType(trans.type)}</span></td>
            <td style="text-align: right;"><strong>${formatCurrency(trans.points || 0)}</strong></td>
            <td style="text-align: right;"><strong style="color: var(--primary-color);">${formatCurrency(trans.amount)}</strong> <span style="color: var(--text-secondary); font-size: 0.85rem;">SAR</span></td>
            <td>${formatPaymentMethod(trans.payment_method)}</td>
            <td>${formatStatus(trans.status)}</td>
            <td>${formatDate(trans.created_at)}</td>
            <td style="text-align: center;">
                <button class="action-btn action-btn-view" onclick="event.stopPropagation(); viewTransaction(${trans.transaction_id})" title="View details">
                    👁️
                </button>
            </td>
        </tr>
    `).join('');
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const paymentMethodFilter = document.getElementById('paymentMethodFilter').value;

    let filtered = allTransactions.filter(trans => {
        const matchesSearch = !searchTerm || 
            trans.transaction_id.toString().includes(searchTerm) ||
            trans.user_id.toString().includes(searchTerm);
        
        const matchesType = !typeFilter || trans.type === typeFilter;
        const matchesStatus = !statusFilter || trans.status === statusFilter;
        const matchesPaymentMethod = !paymentMethodFilter || trans.payment_method === paymentMethodFilter;

        return matchesSearch && matchesType && matchesStatus && matchesPaymentMethod;
    });

    displayTransactions(filtered);
    updateStats(filtered);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('typeFilter').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('paymentMethodFilter').value = '';
    displayTransactions(allTransactions);
    loadStats();
}

// Sort transactions
function sortTransactions(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }

    allTransactions.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        // Handle numeric columns
        if (column.includes('id') || column === 'points' || column === 'amount') {
            aVal = parseFloat(aVal) || 0;
            bVal = parseFloat(bVal) || 0;
        }

        // Handle date columns
        if (column === 'created_at') {
            aVal = new Date(aVal);
            bVal = new Date(bVal);
        }

        // Handle string columns
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (sortDirection === 'asc') {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        } else {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
        }
    });

    displayTransactions(allTransactions);
    updateSortIndicators();
}

function updateSortIndicators() {
    const headers = document.querySelectorAll('#transactionsTable th.sortable');
    headers.forEach(header => {
        const text = header.textContent.replace(' ↕️', '').replace(' ↑', '').replace(' ↓', '').trim();
        header.textContent = text + ' ↕️';
    });

    if (sortColumn) {
        const columnMap = {
            'transaction_id': 0,
            'user_id': 1,
            'type': 2,
            'points': 3,
            'amount': 4,
            'payment_method': 5,
            'status': 6,
            'created_at': 7
        };
        const index = columnMap[sortColumn];
        if (index !== undefined) {
            const header = headers[index];
            const text = header.textContent.replace(' ↕️', '').replace(' ↑', '').replace(' ↓', '').trim();
            header.textContent = text + (sortDirection === 'asc' ? ' ↑' : ' ↓');
        }
    }
}

// Load statistics
function loadStats() {
    updateStats(allTransactions);
}

function updateStats(transactions = allTransactions) {
    const total = transactions.length;
    const totalAmount = transactions.reduce((sum, trans) => sum + parseFloat(trans.amount || 0), 0);
    const completed = transactions.filter(t => t.status === 'completed').length;
    const pending = transactions.filter(t => t.status === 'pending').length;

    document.getElementById('totalTransactions').textContent = total;
    document.getElementById('totalAmount').textContent = formatCurrency(totalAmount);
    document.getElementById('completedTransactions').textContent = completed;
    document.getElementById('pendingTransactions').textContent = pending;
}

// View transaction details
function viewTransaction(transactionId) {
    const transaction = allTransactions.find(t => t.transaction_id === transactionId);
    if (!transaction) return;

    document.getElementById('viewTransactionId').textContent = '#' + transaction.transaction_id;
    document.getElementById('viewUserId').textContent = '#' + transaction.user_id;
    document.getElementById('viewType').innerHTML = `<span class="type-badge type-${transaction.type}">${formatType(transaction.type)}</span>`;
    document.getElementById('viewPoints').textContent = formatCurrency(transaction.points || 0) + ' points';
    document.getElementById('viewAmount').textContent = formatCurrency(transaction.amount) + ' SAR';
    document.getElementById('viewPaymentMethod').textContent = formatPaymentMethod(transaction.payment_method);
    document.getElementById('viewStatus').innerHTML = formatStatus(transaction.status);
    document.getElementById('viewCreatedAt').textContent = formatDate(transaction.created_at);
    
    if (transaction.description) {
        document.getElementById('viewDescription').textContent = transaction.description;
        document.getElementById('descriptionRow').style.display = 'grid';
    } else {
        document.getElementById('descriptionRow').style.display = 'none';
    }

    document.getElementById('viewTransactionModal').style.display = 'block';
}

function closeViewTransactionModal() {
    document.getElementById('viewTransactionModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('viewTransactionModal');
    if (event.target === modal) {
        closeViewTransactionModal();
    }
}

// Admin logout
function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminName');
        window.location.href = 'admin-login.html';
    }
}

// Export transactions
function exportTransactions() {
    const csv = [
        ['Transaction ID', 'User ID', 'Type', 'Points', 'Amount', 'Payment Method', 'Status', 'Created At'],
        ...allTransactions.map(trans => [
            trans.transaction_id,
            trans.user_id,
            trans.type,
            trans.points || 0,
            trans.amount,
            trans.payment_method,
            trans.status,
            trans.created_at
        ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naqlah-gift-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Utility functions
function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatType(type) {
    const types = {
        'purchase': 'Purchase',
        'admin_adjustment': 'Admin Adjustment',
        'bonus': 'Bonus',
        'pending': 'Pending',
        'refund': 'Refund',
        'transfer': 'Transfer'
    };
    return types[type] || type;
}

function formatPaymentMethod(method) {
    const methods = {
        'credit_card': '💳 Credit Card',
        'debit_card': '💳 Debit Card',
        'bank_transfer': '🏦 Bank Transfer',
        'wallet': '💰 Wallet',
        'cash': '💵 Cash',
        'admin': '👤 Admin',
        'bonus': '🎁 Bonus',
        'other': 'Other'
    };
    return methods[method] || method;
}

function formatStatus(status) {
    const statusConfig = {
        'pending': { text: '⏳ Pending', class: 'status-pending' },
        'completed': { text: '✅ Completed', class: 'status-completed' },
        'failed': { text: '❌ Failed', class: 'status-failed' },
        'cancelled': { text: '🚫 Cancelled', class: 'status-cancelled' },
        'refunded': { text: '↩️ Refunded', class: 'status-refunded' }
    };
    
    const config = statusConfig[status] || { text: status, class: 'status-default' };
    return `<span class="status-badge ${config.class}">${config.text}</span>`;
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    if (e.key === 'Escape') {
        closeViewTransactionModal();
    }
});
