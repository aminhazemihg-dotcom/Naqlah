// Admin Redeem Requests JavaScript
let allRedeemRequests = [];
let allUsers = [];
let sortColumn = null;
let sortDirection = 'asc';
let currentRequestId = null;
let currentAction = null;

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
    loadRedeemRequests();
    loadStats();

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', function() {
        applyFilters();
    });
});

// Load all users for name lookup
async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            allUsers = await response.json();
        } else {
            // Demo users
            allUsers = [
                { user_id: 1, full_name: 'Ahmed Al-Saud' },
                { user_id: 2, full_name: 'Fatima Al-Zahra' },
                { user_id: 3, full_name: 'Mohammed Ali' }
            ];
        }
    } catch (error) {
        allUsers = [
            { user_id: 1, full_name: 'Ahmed Al-Saud' },
            { user_id: 2, full_name: 'Fatima Al-Zahra' },
            { user_id: 3, full_name: 'Mohammed Ali' }
        ];
    }
}

// Load all redeem requests
async function loadRedeemRequests() {
    try {
        const response = await fetch('/api/admin/redeem-requests', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('adminToken')
            }
        });

        if (response.ok) {
            allRedeemRequests = await response.json();
            displayRedeemRequests(allRedeemRequests);
        } else {
            // Demo data
            allRedeemRequests = getDemoRedeemRequests();
            displayRedeemRequests(allRedeemRequests);
        }
    } catch (error) {
        console.log('Using demo data');
        allRedeemRequests = getDemoRedeemRequests();
        displayRedeemRequests(allRedeemRequests);
    }
}

// Demo redeem requests data
function getDemoRedeemRequests() {
    return [
        {
            redeem_id: 1,
            user_id: 1,
            points_used: 500,
            redeem_type: 'cash',
            status: 'pending',
            created_at: '2024-02-20 10:30:00',
            completed_at: null,
            file_url: 'https://example.com/proof1.jpg',
            notes: null
        },
        {
            redeem_id: 2,
            user_id: 2,
            points_used: 1000,
            redeem_type: 'gift',
            status: 'approved',
            created_at: '2024-02-19 14:20:00',
            completed_at: '2024-02-19 15:30:00',
            file_url: null,
            notes: 'Approved - Gift card sent'
        },
        {
            redeem_id: 3,
            user_id: 3,
            points_used: 750,
            redeem_type: 'credit',
            status: 'pending',
            created_at: '2024-02-21 09:15:00',
            completed_at: null,
            file_url: 'https://example.com/proof2.jpg',
            notes: null
        },
        {
            redeem_id: 4,
            user_id: 1,
            points_used: 200,
            redeem_type: 'transfer',
            status: 'rejected',
            created_at: '2024-02-18 16:45:00',
            completed_at: '2024-02-18 17:00:00',
            file_url: null,
            notes: 'Rejected - Insufficient documentation'
        },
        {
            redeem_id: 5,
            user_id: 2,
            points_used: 300,
            redeem_type: 'cash',
            status: 'pending',
            created_at: '2024-02-22 11:20:00',
            completed_at: null,
            file_url: 'https://example.com/proof3.jpg',
            notes: null
        }
    ];
}

// Get user name by ID
function getUserName(userId) {
    const user = allUsers.find(u => u.user_id === userId);
    return user ? user.full_name : `User #${userId}`;
}

// Display redeem requests in table
function displayRedeemRequests(requests) {
    const tbody = document.getElementById('redeemRequestsTableBody');
    const requestCount = document.getElementById('requestCount');
    
    requestCount.textContent = `${requests.length} request${requests.length !== 1 ? 's' : ''}`;

    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No redeem requests found</td></tr>';
        return;
    }

    tbody.innerHTML = requests.map(req => {
        const userName = getUserName(req.user_id);
        const hasFile = req.file_url ? '📎' : '';
        
        return `
            <tr onclick="viewRequest(${req.redeem_id})" style="cursor: pointer;">
                <td><strong>#${req.redeem_id}</strong></td>
                <td><strong>#${req.user_id}</strong></td>
                <td>${userName}</td>
                <td style="text-align: right;"><strong style="color: var(--primary-color);">${req.points_used}</strong> <span style="color: var(--text-secondary); font-size: 0.85rem;">points</span></td>
                <td><span class="type-badge type-${req.redeem_type}">${formatRedeemType(req.redeem_type)}</span></td>
                <td>${formatRedeemStatus(req.status)}</td>
                <td>${formatDate(req.created_at)}</td>
                <td>${req.completed_at ? formatDate(req.completed_at) : '<span style="color: var(--text-secondary);">-</span>'}</td>
                <td style="text-align: center;">
                    <button class="action-btn action-btn-view" onclick="event.stopPropagation(); viewRequest(${req.redeem_id})" title="View details">
                        👁️ View
                    </button>
                    ${hasFile ? '<span title="Has proof file">📎</span>' : ''}
                </td>
            </tr>
        `;
    }).join('');
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const typeFilter = document.getElementById('typeFilter').value;

    let filtered = allRedeemRequests.filter(req => {
        const userName = getUserName(req.user_id).toLowerCase();
        const matchesSearch = !searchTerm || 
            req.redeem_id.toString().includes(searchTerm) ||
            req.user_id.toString().includes(searchTerm) ||
            userName.includes(searchTerm);
        
        const matchesStatus = !statusFilter || req.status === statusFilter;
        const matchesType = !typeFilter || req.redeem_type === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
    });

    displayRedeemRequests(filtered);
    updateStats(filtered);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('typeFilter').value = '';
    displayRedeemRequests(allRedeemRequests);
    loadStats();
}

// Sort requests
function sortRequests(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }

    allRedeemRequests.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        if (column.includes('id') || column === 'points_used') {
            aVal = parseFloat(aVal) || 0;
            bVal = parseFloat(bVal) || 0;
        }

        if (column === 'created_at' || column === 'completed_at') {
            aVal = new Date(aVal || 0);
            bVal = new Date(bVal || 0);
        }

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

    displayRedeemRequests(allRedeemRequests);
    updateSortIndicators();
}

function updateSortIndicators() {
    const headers = document.querySelectorAll('#redeemRequestsTable th.sortable');
    headers.forEach(header => {
        const text = header.textContent.replace(' ↕️', '').replace(' ↑', '').replace(' ↓', '').trim();
        header.textContent = text + ' ↕️';
    });

    if (sortColumn) {
        const columnMap = {
            'redeem_id': 0,
            'user_id': 1,
            'points_used': 3,
            'redeem_type': 4,
            'status': 5,
            'created_at': 6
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
    updateStats(allRedeemRequests);
}

function updateStats(requests = allRedeemRequests) {
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'pending').length;
    const approved = requests.filter(r => r.status === 'approved').length;
    const rejected = requests.filter(r => r.status === 'rejected').length;

    document.getElementById('totalRequests').textContent = total;
    document.getElementById('pendingRequests').textContent = pending;
    document.getElementById('approvedRequests').textContent = approved;
    document.getElementById('rejectedRequests').textContent = rejected;
}

// View request details
function viewRequest(redeemId) {
    const request = allRedeemRequests.find(r => r.redeem_id === redeemId);
    if (!request) return;

    currentRequestId = redeemId;

    document.getElementById('viewRedeemId').textContent = '#' + request.redeem_id;
    document.getElementById('viewUserId').textContent = '#' + request.user_id;
    document.getElementById('viewUserName').textContent = getUserName(request.user_id);
    document.getElementById('viewPointsUsed').textContent = request.points_used + ' points';
    document.getElementById('viewRedeemType').innerHTML = `<span class="type-badge type-${request.redeem_type}">${formatRedeemType(request.redeem_type)}</span>`;
    document.getElementById('viewStatus').innerHTML = formatRedeemStatus(request.status);
    document.getElementById('viewCreatedAt').textContent = formatDate(request.created_at);
    document.getElementById('viewCompletedAt').textContent = request.completed_at ? formatDate(request.completed_at) : 'Not completed';
    
    if (request.file_url) {
        document.getElementById('viewFileUrl').innerHTML = `<a href="${request.file_url}" target="_blank" style="color: var(--primary-color);">View File</a>`;
        document.getElementById('fileUrlRow').style.display = 'grid';
        
        // Show preview if image
        const preview = document.getElementById('proofFilePreview');
        const content = document.getElementById('proofFileContent');
        if (request.file_url.match(/\.(jpg|jpeg|png|gif)$/i)) {
            content.innerHTML = `<img src="${request.file_url}" alt="Proof" style="max-width: 100%; border-radius: 8px; margin-top: 10px;">`;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    } else {
        document.getElementById('fileUrlRow').style.display = 'none';
        document.getElementById('proofFilePreview').style.display = 'none';
    }
    
    if (request.notes) {
        document.getElementById('viewNotes').textContent = request.notes;
        document.getElementById('notesRow').style.display = 'grid';
    } else {
        document.getElementById('notesRow').style.display = 'none';
    }

    // Show approve/reject buttons only for pending requests
    const approveBtn = document.getElementById('approveBtn');
    const rejectBtn = document.getElementById('rejectBtn');
    if (request.status === 'pending') {
        approveBtn.style.display = 'inline-flex';
        rejectBtn.style.display = 'inline-flex';
    } else {
        approveBtn.style.display = 'none';
        rejectBtn.style.display = 'none';
    }

    document.getElementById('viewRequestModal').style.display = 'block';
}

function closeViewRequestModal() {
    document.getElementById('viewRequestModal').style.display = 'none';
    currentRequestId = null;
}

// Approve request
function approveRequest() {
    if (!currentRequestId) return;
    currentAction = 'approve';
    showActionModal('Approve Request', 'Are you sure you want to approve this redeem request?', true);
}

// Reject request
function rejectRequest() {
    if (!currentRequestId) return;
    currentAction = 'reject';
    showActionModal('Reject Request', 'Are you sure you want to reject this redeem request?', true);
}

function showActionModal(title, message, showNotes) {
    document.getElementById('actionModalTitle').textContent = title;
    document.getElementById('actionModalMessage').textContent = message;
    document.getElementById('notesInputGroup').style.display = showNotes ? 'block' : 'none';
    document.getElementById('actionModal').style.display = 'block';
}

function closeActionModal() {
    document.getElementById('actionModal').style.display = 'none';
    document.getElementById('actionNotes').value = '';
    currentAction = null;
}

function confirmAction() {
    if (!currentRequestId || !currentAction) return;

    const notes = document.getElementById('actionNotes').value.trim();
    const status = currentAction === 'approve' ? 'approved' : 'rejected';

    // Update request
    const request = allRedeemRequests.find(r => r.redeem_id === currentRequestId);
    if (request) {
        request.status = status;
        request.completed_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
        if (notes) {
            request.notes = notes;
        }

        // Update display
        displayRedeemRequests(allRedeemRequests);
        loadStats();
        closeActionModal();
        closeViewRequestModal();
        
        alert(`Request ${currentAction === 'approve' ? 'approved' : 'rejected'} successfully!`);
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

// Export redeem requests
function exportRedeemRequests() {
    const csv = [
        ['Redeem ID', 'User ID', 'User Name', 'Points Used', 'Redeem Type', 'Status', 'Created At', 'Completed At', 'File URL'],
        ...allRedeemRequests.map(req => [
            req.redeem_id,
            req.user_id,
            getUserName(req.user_id),
            req.points_used,
            req.redeem_type,
            req.status,
            req.created_at,
            req.completed_at || '',
            req.file_url || ''
        ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naqlah-gift-redeem-requests-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatRedeemType(type) {
    const types = {
        'cash': '💰 Cash',
        'gift': '🎁 Gift',
        'credit': '💳 Credit',
        'transfer': '↔️ Transfer'
    };
    return types[type] || type;
}

function formatRedeemStatus(status) {
    const statusConfig = {
        'pending': { text: '⏳ Pending', class: 'status-pending' },
        'approved': { text: '✅ Approved', class: 'status-completed' },
        'rejected': { text: '❌ Rejected', class: 'status-failed' }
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
        closeViewRequestModal();
        closeActionModal();
    }
});

// Close modals when clicking outside
window.onclick = function(event) {
    const viewModal = document.getElementById('viewRequestModal');
    const actionModal = document.getElementById('actionModal');
    
    if (event.target === viewModal) {
        closeViewRequestModal();
    }
    if (event.target === actionModal) {
        closeActionModal();
    }
}
