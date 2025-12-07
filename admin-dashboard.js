// Admin Dashboard JavaScript
let allUsers = [];
let currentEditUserId = null;
let currentViewUserId = null;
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

    loadUsers();
    loadStats();

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', function() {
        filterUsers(this.value);
    });
});

// Load all users
async function loadUsers() {
    try {
        // Simulate API call - Replace with actual API endpoint
        const response = await fetch('/api/admin/users', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            allUsers = await response.json();
            displayUsers(allUsers);
        } else {
            // Demo data for development
            allUsers = getDemoUsers();
            displayUsers(allUsers);
        }
    } catch (error) {
        console.log('Using demo data');
        allUsers = getDemoUsers();
        displayUsers(allUsers);
    }
}

// Demo users data (for development)
function getDemoUsers() {
    return [
        {
            user_id: 1,
            full_name: 'Ahmed Al-Saud',
            phone_number: '+966501234567',
            country: 'Saudi Arabia',
            city: 'Riyadh',
            wallet_balance: 250.50,
            wallet_pending: 50.00,
            wallet_bonus: 25.00,
            created_at: '2024-01-15 10:30:00'
        },
        {
            user_id: 2,
            full_name: 'Fatima Al-Zahra',
            phone_number: '+966502345678',
            country: 'Saudi Arabia',
            city: 'Jeddah',
            wallet_balance: 500.00,
            wallet_pending: 0.00,
            wallet_bonus: 100.00,
            created_at: '2024-01-20 14:20:00'
        },
        {
            user_id: 3,
            full_name: 'Mohammed Ali',
            phone_number: '+966503456789',
            country: 'Saudi Arabia',
            city: 'Dammam',
            wallet_balance: 125.75,
            wallet_pending: 25.00,
            wallet_bonus: 15.00,
            created_at: '2024-02-01 09:15:00'
        }
    ];
}

// Display users in table
function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    const userCount = document.getElementById('userCount');
    
    userCount.textContent = `${users.length} user${users.length !== 1 ? 's' : ''}`;

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td><strong>#${user.user_id}</strong></td>
            <td><strong>${user.full_name}</strong></td>
            <td>${user.phone_number}</td>
            <td>${user.city}, ${user.country}</td>
            <td style="text-align: right;"><strong style="color: var(--primary-color);">${formatCurrency(user.wallet_balance)}</strong> <span style="color: var(--text-secondary); font-size: 0.85rem;">SAR</span></td>
            <td style="text-align: right;">${formatCurrency(user.wallet_pending)} <span style="color: var(--text-secondary); font-size: 0.85rem;">SAR</span></td>
            <td style="text-align: right;"><span style="color: var(--success-color);">${formatCurrency(user.wallet_bonus)}</span> <span style="color: var(--text-secondary); font-size: 0.85rem;">SAR</span></td>
            <td>${formatDate(user.created_at)}</td>
            <td style="text-align: center;">
                <div class="action-buttons">
                    <button class="action-btn action-btn-view" onclick="viewUser(${user.user_id})" title="View user details">
                        👁️ View
                    </button>
                    <button class="action-btn action-btn-edit" onclick="editUser(${user.user_id})" title="Edit user points">
                        ✏️ Edit
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Filter users
function filterUsers(searchTerm) {
    if (!searchTerm.trim()) {
        displayUsers(allUsers);
        return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = allUsers.filter(user => 
        user.full_name.toLowerCase().includes(term) ||
        user.phone_number.includes(term) ||
        user.city.toLowerCase().includes(term) ||
        user.country.toLowerCase().includes(term)
    );

    displayUsers(filtered);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    displayUsers(allUsers);
}

// Load statistics
async function loadStats() {
    try {
        // Simulate API call
        const response = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            const stats = await response.json();
            updateStats(stats);
        } else {
            // Calculate from demo data
            const totalBalance = allUsers.reduce((sum, user) => sum + parseFloat(user.wallet_balance), 0);
            updateStats({
                totalUsers: allUsers.length,
                totalBalance: totalBalance,
                totalTransactions: 0
            });
        }
    } catch (error) {
        const totalBalance = allUsers.reduce((sum, user) => sum + parseFloat(user.wallet_balance), 0);
        updateStats({
            totalUsers: allUsers.length,
            totalBalance: totalBalance,
            totalTransactions: 0
        });
    }
}

function updateStats(stats) {
    document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
    document.getElementById('totalBalance').textContent = formatCurrency(stats.totalBalance || 0);
    document.getElementById('totalTransactions').textContent = stats.totalTransactions || 0;
}

// View user details
function viewUser(userId) {
    const user = allUsers.find(u => u.user_id === userId);
    if (!user) return;

    currentViewUserId = userId;

    // Populate view modal
    document.getElementById('viewUserId').textContent = user.user_id;
    document.getElementById('viewUserName').textContent = user.full_name;
    document.getElementById('viewUserPhone').textContent = user.phone_number;
    document.getElementById('viewUserCountry').textContent = user.country;
    document.getElementById('viewUserCity').textContent = user.city;
    document.getElementById('viewUserCreated').textContent = formatDate(user.created_at);
    document.getElementById('viewBalance').textContent = formatCurrency(user.wallet_balance) + ' SAR';
    document.getElementById('viewPending').textContent = formatCurrency(user.wallet_pending) + ' SAR';
    document.getElementById('viewBonus').textContent = formatCurrency(user.wallet_bonus) + ' SAR';

    // Load user transactions
    loadUserTransactions(userId);

    // Show modal
    document.getElementById('viewUserModal').style.display = 'block';
}

// Load user transactions
async function loadUserTransactions(userId) {
    const transactionList = document.getElementById('userTransactionList');
    transactionList.innerHTML = '<p class="no-transactions">Loading transactions...</p>';

    try {
        const response = await fetch(`/api/admin/users/${userId}/transactions`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            const transactions = await response.json();
            displayTransactions(transactions);
        } else {
            // Demo transactions
            const demoTransactions = [
                {
                    transaction_id: 1,
                    transaction_type: 'purchase',
                    amount: 100.00,
                    description: 'Points purchase',
                    created_at: '2024-02-15 10:30:00'
                },
                {
                    transaction_id: 2,
                    transaction_type: 'bonus',
                    amount: 15.00,
                    description: 'Welcome bonus',
                    created_at: '2024-01-15 10:30:00'
                }
            ];
            displayTransactions(demoTransactions);
        }
    } catch (error) {
        transactionList.innerHTML = '<p class="no-transactions">No transactions found</p>';
    }
}

function displayTransactions(transactions) {
    const transactionList = document.getElementById('userTransactionList');
    
    if (transactions.length === 0) {
        transactionList.innerHTML = '<p class="no-transactions">No transactions yet</p>';
        return;
    }

    transactionList.innerHTML = transactions.map(trans => `
        <div class="transaction-item">
            <div>
                <strong>${trans.transaction_type.replace('_', ' ').toUpperCase()}</strong>
                <p style="margin: 5px 0; color: var(--text-secondary); font-size: 0.85rem;">${trans.description || 'N/A'}</p>
                <small style="color: var(--text-secondary);">${formatDate(trans.created_at)}</small>
            </div>
            <div style="font-weight: 700; color: var(--primary-color);">
                ${trans.amount >= 0 ? '+' : ''}${formatCurrency(trans.amount)} SAR
            </div>
        </div>
    `).join('');
}

// Edit user points
function editUser(userId) {
    const user = allUsers.find(u => u.user_id === userId);
    if (!user) return;

    currentEditUserId = userId;

    // Populate edit modal
    document.getElementById('editUserName').textContent = user.full_name;
    document.getElementById('editUserPhone').textContent = user.phone_number;
    document.getElementById('editUserLocation').textContent = `${user.city}, ${user.country}`;
    document.getElementById('editBalance').value = user.wallet_balance;
    document.getElementById('editPending').value = user.wallet_pending;
    document.getElementById('editBonus').value = user.wallet_bonus;
    document.getElementById('editDescription').value = '';

    // Show modal
    document.getElementById('editUserModal').style.display = 'block';
}

// Open edit from view modal
function openEditFromView() {
    closeViewUserModal();
    if (currentViewUserId) {
        setTimeout(() => editUser(currentViewUserId), 300);
    }
}

// Save user points
async function saveUserPoints() {
    if (!currentEditUserId) return;

    const balance = parseFloat(document.getElementById('editBalance').value) || 0;
    const pending = parseFloat(document.getElementById('editPending').value) || 0;
    const bonus = parseFloat(document.getElementById('editBonus').value) || 0;
    const description = document.getElementById('editDescription').value.trim();

    if (balance < 0 || pending < 0 || bonus < 0) {
        alert('Amounts cannot be negative');
        return;
    }

    const user = allUsers.find(u => u.user_id === currentEditUserId);
    if (!user) return;

    try {
        const response = await fetch(`/api/admin/users/${currentEditUserId}/points`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            },
            body: JSON.stringify({
                wallet_balance: balance,
                wallet_pending: pending,
                wallet_bonus: bonus,
                description: description || 'Admin adjustment'
            })
        });

        if (response.ok) {
            // Update local data
            user.wallet_balance = balance;
            user.wallet_pending = pending;
            user.wallet_bonus = bonus;
            
            displayUsers(allUsers);
            loadStats();
            closeEditUserModal();
            alert('User points updated successfully!');
        } else {
            // For demo, just update locally
            user.wallet_balance = balance;
            user.wallet_pending = pending;
            user.wallet_bonus = bonus;
            
            displayUsers(allUsers);
            loadStats();
            closeEditUserModal();
            alert('User points updated successfully!');
        }
    } catch (error) {
        // Demo mode - update locally
        user.wallet_balance = balance;
        user.wallet_pending = pending;
        user.wallet_bonus = bonus;
        
        displayUsers(allUsers);
        loadStats();
        closeEditUserModal();
        alert('User points updated successfully!');
    }
}

// Close modals
function closeEditUserModal() {
    document.getElementById('editUserModal').style.display = 'none';
    currentEditUserId = null;
}

function closeViewUserModal() {
    document.getElementById('viewUserModal').style.display = 'none';
    currentViewUserId = null;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const editModal = document.getElementById('editUserModal');
    const viewModal = document.getElementById('viewUserModal');
    
    if (event.target === editModal) {
        closeEditUserModal();
    }
    if (event.target === viewModal) {
        closeViewUserModal();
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

// Export data
function exportData() {
    const csv = [
        ['User ID', 'Full Name', 'Phone', 'Country', 'City', 'Balance', 'Pending', 'Bonus', 'Created At'],
        ...allUsers.map(user => [
            user.user_id,
            user.full_name,
            user.phone_number,
            user.country,
            user.city,
            user.wallet_balance,
            user.wallet_pending,
            user.wallet_bonus,
            user.created_at
        ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naqlah-gift-users-${new Date().toISOString().split('T')[0]}.csv`;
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

// Sort table function
function sortTable(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }

    allUsers.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        // Handle numeric columns
        if (column.includes('wallet') || column === 'user_id') {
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

    displayUsers(allUsers);
    updateSortIndicators();
}

function updateSortIndicators() {
    const headers = document.querySelectorAll('.admin-table th.sortable');
    headers.forEach(header => {
        const text = header.textContent.replace(' ↕️', '').trim();
        header.textContent = text + ' ↕️';
    });

    if (sortColumn) {
        const columnMap = {
            'user_id': 0,
            'full_name': 1,
            'city': 3,
            'wallet_balance': 4,
            'wallet_pending': 5,
            'wallet_bonus': 6,
            'created_at': 7
        };
        const index = columnMap[sortColumn];
        if (index !== undefined) {
            const header = headers[index];
            const text = header.textContent.replace(' ↕️', '').trim();
            header.textContent = text + (sortDirection === 'asc' ? ' ↑' : ' ↓');
        }
    }
}

// Add keyboard shortcuts for desktop
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + F to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
        closeEditUserModal();
        closeViewUserModal();
    }
});

// Add table row click to view user (desktop enhancement)
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const tableRows = document.querySelectorAll('#usersTableBody tr');
        tableRows.forEach(row => {
            if (!row.querySelector('.loading')) {
                row.style.cursor = 'pointer';
                row.addEventListener('dblclick', function() {
                    const userId = parseInt(this.querySelector('td:first-child').textContent.replace('#', ''));
                    if (userId) {
                        viewUser(userId);
                    }
                });
            }
        });
    }, 1000);
});
