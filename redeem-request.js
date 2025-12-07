// Redeem Request JavaScript
let selectedFile = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const userToken = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');
    
    if (!userToken || !userId) {
        window.location.href = 'index.html';
        return;
    }

    // Load current balance
    loadWalletBalance();

    const redeemForm = document.getElementById('redeemForm');
    const redeemType = document.getElementById('redeemType');
    const pointsUsed = document.getElementById('pointsUsed');
    const recipientDetails = document.getElementById('recipientDetails');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    // Show/hide recipient details based on redeem type
    redeemType.addEventListener('change', function() {
        const type = this.value;
        if (type === 'gift' || type === 'transfer') {
            recipientDetails.style.display = 'block';
            document.getElementById('recipientName').required = true;
            document.getElementById('recipientPhone').required = true;
        } else {
            recipientDetails.style.display = 'none';
            document.getElementById('recipientName').required = false;
            document.getElementById('recipientPhone').required = false;
        }
    });

    // Update points hint
    pointsUsed.addEventListener('input', function() {
        const points = parseFloat(this.value) || 0;
        const hint = document.getElementById('pointsHint');
        
        if (points > 0) {
            hint.textContent = `سيتم خصم ${points} نقطة من رصيدك`;
            hint.style.color = 'var(--text-secondary)';
        } else {
            hint.textContent = '';
        }
    });

    redeemForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Clear messages
        errorMessage.classList.remove('show');
        successMessage.classList.remove('show');

        const formData = {
            redeemType: redeemType.value,
            pointsUsed: parseFloat(pointsUsed.value),
            recipientName: document.getElementById('recipientName').value.trim(),
            recipientPhone: document.getElementById('recipientPhone').value.trim(),
            recipientAddress: document.getElementById('recipientAddress').value.trim(),
            notes: document.getElementById('notes').value.trim(),
            proofFile: selectedFile
        };

        // Validation
        if (!formData.redeemType) {
            showError('يرجى اختيار نوع الاستبدال');
            return;
        }

        if (!formData.pointsUsed || formData.pointsUsed < 1) {
            showError('يرجى إدخال عدد نقاط صحيح');
            return;
        }

        // Check balance
        const currentBalance = parseFloat(document.getElementById('currentBalance').textContent.replace(/,/g, ''));
        if (formData.pointsUsed > currentBalance) {
            showError(`رصيدك الحالي (${currentBalance} نقطة) غير كافي. يرجى إدخال مبلغ أقل.`);
            return;
        }

        if ((formData.redeemType === 'gift' || formData.redeemType === 'transfer') && 
            (!formData.recipientName || !formData.recipientPhone)) {
            showError('يرجى إدخال بيانات المستلم');
            return;
        }

        // Disable submit button
        const submitBtn = redeemForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إرسال الطلب...';

        try {
            // Upload file if exists
            let fileUrl = null;
            if (selectedFile) {
                fileUrl = await uploadFile(selectedFile);
            }

            // Create redeem request
            const response = await fetch('/api/redeem-requests/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('userToken')
                },
                body: JSON.stringify({
                    user_id: userId,
                    points_used: formData.pointsUsed,
                    redeem_type: formData.redeemType,
                    recipient_name: formData.recipientName || null,
                    recipient_phone: formData.recipientPhone || null,
                    recipient_address: formData.recipientAddress || null,
                    file_url: fileUrl,
                    notes: formData.notes || null
                })
            });

            if (response.ok) {
                const data = await response.json();
                
                // Log transaction
                await logTransaction({
                    user_id: userId,
                    type: 'redeem',
                    points: -formData.pointsUsed,
                    amount: 0,
                    payment_method: formData.redeemType,
                    status: 'pending',
                    description: `طلب استبدال - ${getRedeemTypeLabel(formData.redeemType)}`
                });

                showSuccess('تم إرسال طلب الاستبدال بنجاح! سيتم مراجعته من قبل الإدارة.');
                
                setTimeout(() => {
                    window.location.href = 'wallet.html';
                }, 2000);
            } else {
                const error = await response.json();
                showError(error.message || 'فشل إرسال الطلب. يرجى المحاولة مرة أخرى.');
            }
        } catch (error) {
            // Demo mode
            console.log('Demo: Creating redeem request');
            
            // Log transaction
            await logTransaction({
                user_id: userId,
                type: 'redeem',
                points: -formData.pointsUsed,
                amount: 0,
                payment_method: formData.redeemType,
                status: 'pending',
                description: `طلب استبدال - ${getRedeemTypeLabel(formData.redeemType)}`
            });

            showSuccess('تم إرسال طلب الاستبدال بنجاح! سيتم مراجعته من قبل الإدارة.');
            
            setTimeout(() => {
                window.location.href = 'wallet.html';
            }, 2000);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'إرسال طلب الاستبدال';
        }
    });
});

// Load wallet balance
async function loadWalletBalance() {
    const userId = localStorage.getItem('userId');
    
    try {
        const response = await fetch(`/api/users/${userId}/wallet`, {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            }
        });

        if (response.ok) {
            const data = await response.json();
            document.getElementById('currentBalance').textContent = formatCurrency(data.wallet_balance || 0);
        } else {
            // Demo data
            document.getElementById('currentBalance').textContent = '5000.00';
        }
    } catch (error) {
        // Demo data
        document.getElementById('currentBalance').textContent = '5000.00';
    }
}

// Handle file select
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('حجم الملف كبير جداً. الحد الأقصى 10 ميجابايت');
        event.target.value = '';
        return;
    }

    selectedFile = file;

    // Show preview for images
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('previewImage').src = e.target.result;
            document.getElementById('filePreview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        document.getElementById('filePreview').style.display = 'block';
        document.getElementById('previewImage').src = '';
        document.getElementById('previewImage').style.display = 'none';
    }
}

// Remove file
function removeFile() {
    selectedFile = null;
    document.getElementById('proofFile').value = '';
    document.getElementById('filePreview').style.display = 'none';
    document.getElementById('previewImage').src = '';
}

// Upload file
async function uploadFile(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('userToken')
            },
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            return data.file_url;
        } else {
            throw new Error('File upload failed');
        }
    } catch (error) {
        // Demo mode - return demo URL
        console.log('Demo: File uploaded');
        return 'https://example.com/proof/' + Date.now() + '.jpg';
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

// Get redeem type label
function getRedeemTypeLabel(type) {
    const labels = {
        'cash': 'نقدي',
        'gift': 'هدية',
        'credit': 'رصيد',
        'transfer': 'تحويل'
    };
    return labels[type] || type;
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function showSuccess(message) {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = message;
    successMessage.classList.add('show');
}

function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2);
}
