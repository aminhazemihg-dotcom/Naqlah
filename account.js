// Account Page JavaScript
const API_BASE_URL = 'http://localhost:3000/api';

let currentRating = 0;

// Load account data on page load
document.addEventListener('DOMContentLoaded', function() {
    loadAccountInfo();
    loadRunningProcesses();
    setupRatingStars();
});

// Load account information
function loadAccountInfo() {
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const userPhone = localStorage.getItem('userPhone');
    const userEmail = localStorage.getItem('userEmail');
    
    if (userId) {
        document.getElementById('accountId').textContent = '#' + userId;
    }
    
    if (userName) {
        document.getElementById('accountHolderName').textContent = userName;
    }
    
    if (userPhone) {
        document.getElementById('accountPhone').textContent = userPhone;
    }
    
    if (userEmail) {
        document.getElementById('accountEmail').textContent = userEmail;
    }
    
    // Try to fetch from API if available
    if (userId) {
        fetchAccountData(userId);
    } else {
        // Demo mode
        showDemoAccountData();
    }
}

// Fetch account data from API
async function fetchAccountData(userId) {
    try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            updateAccountInfo(data);
        }
    } catch (error) {
        console.error('Error fetching account data:', error);
        showDemoAccountData();
    }
}

// Update account info with API data
function updateAccountInfo(data) {
    if (data.full_name) {
        document.getElementById('accountHolderName').textContent = data.full_name;
    }
    if (data.phone_number) {
        document.getElementById('accountPhone').textContent = data.phone_number;
    }
    if (data.email) {
        document.getElementById('accountEmail').textContent = data.email;
    }
    if (data.user_id) {
        document.getElementById('accountId').textContent = '#' + data.user_id;
    }
}

// Show demo account data
function showDemoAccountData() {
    document.getElementById('accountHolderName').textContent = 'محمد أحمد';
    document.getElementById('accountId').textContent = '#12345';
    document.getElementById('accountPhone').textContent = '0912345678';
    document.getElementById('accountEmail').textContent = 'user@example.com';
}

// Load running processes
function loadRunningProcesses() {
    const userId = localStorage.getItem('userId');
    
    if (userId) {
        fetchRunningProcesses(userId);
    } else {
        // Demo mode
        showDemoProcesses();
    }
}

// Fetch running processes from API
async function fetchRunningProcesses(userId) {
    try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${API_BASE_URL}/users/${userId}/redeem-requests?status=pending,approved`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayProcesses(data);
        }
    } catch (error) {
        console.error('Error fetching processes:', error);
        showDemoProcesses();
    }
}

// Display processes
function displayProcesses(processes) {
    const processesList = document.getElementById('processesList');
    
    if (!processes || processes.length === 0) {
        processesList.innerHTML = '<p class="no-processes">لا توجد عمليات جارية</p>';
        return;
    }
    
    processesList.innerHTML = processes.map(process => createProcessCard(process)).join('');
}

// Create process card HTML
function createProcessCard(process) {
    const statusLabels = {
        'pending': { text: 'قيد المراجعة', class: 'pending', icon: '⏳' },
        'approved': { text: 'قيد التوصيل', class: 'processing', icon: '📦' },
        'completed': { text: 'مكتملة', class: 'completed', icon: '✅' },
        'rejected': { text: 'مرفوضة', class: 'rejected', icon: '❌' }
    };
    
    const status = statusLabels[process.status] || { text: process.status, class: 'pending', icon: '⏳' };
    const isCompleted = process.status === 'completed';
    
    return `
        <div class="process-card card">
            <div class="process-header">
                <div class="process-icon">${status.icon}</div>
                <div class="process-info">
                    <h3>هدية ${process.redeem_type === 'gift' ? 'مادية' : process.redeem_type === 'cash' ? 'نقدية' : process.redeem_type === 'credit' ? 'رصيد' : 'تحويل'}</h3>
                    <p class="process-date">${formatDate(process.created_at)}</p>
                </div>
                <div class="process-status ${status.class}">${status.text}</div>
            </div>
            <div class="process-details">
                <div class="process-detail-item">
                    <span class="detail-label">النقاط المستخدمة:</span>
                    <span class="detail-value">${process.points_used} SNGP</span>
                </div>
                ${process.recipient_name ? `
                <div class="process-detail-item">
                    <span class="detail-label">المستلم:</span>
                    <span class="detail-value">${process.recipient_name}</span>
                </div>
                ` : ''}
            </div>
            <div class="process-actions">
                <button class="btn btn-primary btn-small" onclick="checkStatus('${process.redeem_id || process.id}')">
                    تحقق من الحالة
                </button>
                ${isCompleted ? `
                <button class="btn btn-alert btn-small" onclick="openComplainModal('${process.redeem_id || process.id}')">
                    شكوى
                </button>
                <button class="btn btn-secondary btn-small" onclick="openRateModal('${process.redeem_id || process.id}')">
                    تقييم
                </button>
                ` : ''}
            </div>
        </div>
    `;
}

// Show demo processes
function showDemoProcesses() {
    const demoProcesses = [
        {
            id: '1',
            redeem_type: 'gift',
            points_used: 500,
            status: 'approved',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            recipient_name: 'أحمد محمد'
        },
        {
            id: '2',
            redeem_type: 'cash',
            points_used: 200,
            status: 'pending',
            created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '3',
            redeem_type: 'gift',
            points_used: 1000,
            status: 'completed',
            created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            recipient_name: 'فاطمة علي'
        }
    ];
    
    displayProcesses(demoProcesses);
}

// Check status
function checkStatus(processId) {
    const modal = document.getElementById('statusModal');
    const statusContent = document.getElementById('statusContent');
    
    // Fetch status details
    statusContent.innerHTML = `
        <div class="status-details">
            <div class="status-timeline">
                <div class="timeline-item active">
                    <div class="timeline-icon">✅</div>
                    <div class="timeline-content">
                        <h4>تم إنشاء الطلب</h4>
                        <p>${formatDate(new Date().toISOString())}</p>
                    </div>
                </div>
                <div class="timeline-item active">
                    <div class="timeline-icon">⏳</div>
                    <div class="timeline-content">
                        <h4>قيد المعالجة</h4>
                        <p>جاري معالجة طلبك</p>
                    </div>
                </div>
                <div class="timeline-item">
                    <div class="timeline-icon">📦</div>
                    <div class="timeline-content">
                        <h4>قيد التوصيل</h4>
                        <p>سيتم التوصيل قريباً</p>
                    </div>
                </div>
                <div class="timeline-item">
                    <div class="timeline-icon">✅</div>
                    <div class="timeline-content">
                        <h4>تم التوصيل</h4>
                        <p>في انتظار التأكيد</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close status modal
function closeStatusModal() {
    const modal = document.getElementById('statusModal');
    modal.style.display = 'none';
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Open complain modal
function openComplainModal(giftId) {
    const modal = document.getElementById('complainModal');
    document.getElementById('complainGiftId').value = giftId;
    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close complain modal
function closeComplainModal() {
    const modal = document.getElementById('complainModal');
    modal.style.display = 'none';
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    document.getElementById('complainForm').reset();
}

// Submit complain
function submitComplain() {
    const form = document.getElementById('complainForm');
    const formData = {
        giftId: document.getElementById('complainGiftId').value,
        type: document.getElementById('complainType').value,
        details: document.getElementById('complainDetails').value
    };
    
    if (!formData.type || !formData.details) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    // Submit to API
    console.log('Submitting complain:', formData);
    
    // Demo: Show success message
    alert('تم إرسال الشكوى بنجاح. سيتم مراجعتها قريباً.');
    closeComplainModal();
}

// Setup rating stars
function setupRatingStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            currentRating = parseInt(this.dataset.rating);
            updateRatingDisplay(currentRating);
        });
        
        star.addEventListener('mouseenter', function() {
            const rating = parseInt(this.dataset.rating);
            highlightStars(rating);
        });
    });
    
    document.getElementById('ratingStars').addEventListener('mouseleave', function() {
        highlightStars(currentRating);
    });
}

// Update rating display
function updateRatingDisplay(rating) {
    currentRating = rating;
    document.getElementById('selectedRating').value = rating;
    
    const ratingTexts = {
        1: 'سيء جداً',
        2: 'سيء',
        3: 'متوسط',
        4: 'جيد',
        5: 'ممتاز'
    };
    
    document.getElementById('ratingText').textContent = ratingTexts[rating] || 'اختر التقييم';
    highlightStars(rating);
}

// Highlight stars
function highlightStars(rating) {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.style.opacity = '1';
            star.style.transform = 'scale(1.1)';
        } else {
            star.style.opacity = '0.3';
            star.style.transform = 'scale(1)';
        }
    });
}

// Open rate modal
function openRateModal(giftId) {
    const modal = document.getElementById('rateModal');
    document.getElementById('rateGiftId').value = giftId;
    currentRating = 0;
    updateRatingDisplay(0);
    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close rate modal
function closeRateModal() {
    const modal = document.getElementById('rateModal');
    modal.style.display = 'none';
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    document.getElementById('rateForm').reset();
    currentRating = 0;
    updateRatingDisplay(0);
}

// Submit rate
function submitRate() {
    const form = document.getElementById('rateForm');
    const formData = {
        giftId: document.getElementById('rateGiftId').value,
        rating: document.getElementById('selectedRating').value,
        comment: document.getElementById('rateComment').value
    };
    
    if (formData.rating === '0') {
        alert('يرجى اختيار التقييم');
        return;
    }
    
    // Submit to API
    console.log('Submitting rate:', formData);
    
    // Demo: Show success message
    alert('شكراً لك! تم إرسال تقييمك بنجاح.');
    closeRateModal();
}

// Go to home
function goToHome() {
    window.location.href = 'index.html';
}

// Format date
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

// Close modals when clicking outside
window.onclick = function(event) {
    const statusModal = document.getElementById('statusModal');
    const complainModal = document.getElementById('complainModal');
    const rateModal = document.getElementById('rateModal');
    
    if (event.target === statusModal) {
        closeStatusModal();
    }
    if (event.target === complainModal) {
        closeComplainModal();
    }
    if (event.target === rateModal) {
        closeRateModal();
    }
}
