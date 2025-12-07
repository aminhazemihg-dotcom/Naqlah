# API Endpoints Documentation
# توثيق نقاط الربط مع الخادم

---

## 🔐 Authentication / المصادقة

### User Registration / تسجيل المستخدم
```
POST /api/users/register
Content-Type: application/json

Request Body:
{
  "full_name": "أحمد السعد",
  "phone_number": "+966501234567",
  "country": "Saudi Arabia",
  "city": "الرياض",
  "password_hash": "hashed_password"
}

Response:
{
  "success": true,
  "user_id": 1,
  "message": "تم التسجيل بنجاح"
}
```

### Resend OTP / إعادة إرسال OTP
```
POST /api/users/resend-otp
Content-Type: application/json

Request Body:
{
  "phone_number": "+966501234567"
}

Response:
{
  "success": true,
  "message": "تم إرسال الرمز بنجاح"
}
```

### Verify OTP / التحقق من OTP
```
POST /api/users/verify-otp
Content-Type: application/json

Request Body:
{
  "user_id": 1,
  "phone_number": "+966501234567",
  "otp_code": "123456"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user_id": 1,
  "full_name": "أحمد السعد"
}
```

### Add Trial Points / إضافة النقاط التجريبية
```
POST /api/users/add-trial-points
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "user_id": 1,
  "points": 5000,
  "description": "نقاط تجريبية - ترحيب"
}

Response:
{
  "success": true,
  "wallet_balance": 5000.00,
  "message": "تم إضافة النقاط بنجاح"
}
```

---

## 💰 Wallet / المحفظة

### Get Wallet Balance / الحصول على رصيد المحفظة
```
GET /api/users/{userId}/wallet
Authorization: Bearer {token}

Response:
{
  "wallet_balance": 5000.00,
  "wallet_pending": 0.00,
  "wallet_bonus": 0.00
}
```

### Purchase Points / شراء النقاط
```
POST /api/users/purchase-points
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "user_id": 1,
  "points": 100,
  "amount": 100,
  "bonus": 15,
  "payment_method": "credit_card"
}

Response:
{
  "success": true,
  "transaction_id": 1,
  "new_balance": 5115.00,
  "message": "تم الشراء بنجاح"
}
```

### Get Transaction History / سجل المعاملات
```
GET /api/users/{userId}/transactions
Authorization: Bearer {token}

Response:
[
  {
    "transaction_id": 1,
    "type": "bonus",
    "points": 5000,
    "amount": 0,
    "description": "نقاط تجريبية - ترحيب",
    "created_at": "2024-02-20T10:30:00Z"
  }
]
```

---

## 🎁 Redeem Requests / طلبات الاستبدال

### Create Redeem Request / إنشاء طلب استبدال
```
POST /api/redeem-requests/create
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "user_id": 1,
  "points_used": 500,
  "redeem_type": "cash",
  "recipient_name": "أحمد السعد",
  "recipient_phone": "+966501234567",
  "recipient_address": "الرياض، حي النرجس",
  "file_url": "https://example.com/proof.jpg",
  "notes": "ملاحظات إضافية"
}

Response:
{
  "success": true,
  "redeem_id": 1,
  "message": "تم إرسال الطلب بنجاح"
}
```

---

## 📊 Transactions / المعاملات

### Create Transaction / إنشاء معاملة
```
POST /api/transactions/create
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "user_id": 1,
  "type": "purchase",
  "points": 100,
  "amount": 100,
  "payment_method": "credit_card",
  "status": "completed",
  "description": "شراء 100 نقطة"
}

Response:
{
  "success": true,
  "transaction_id": 1
}
```

---

## 📤 File Upload / رفع الملفات

### Upload File / رفع ملف
```
POST /api/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

Request Body:
file: (binary file)

Response:
{
  "success": true,
  "file_url": "https://example.com/uploads/file.jpg"
}
```

---

## 👨‍💼 Admin APIs / واجهات المدير

### Admin Login / تسجيل دخول المدير
```
POST /api/admin/login
Content-Type: application/json

Request Body:
{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "token": "admin_jwt_token",
  "adminName": "Administrator"
}
```

### Get All Users / الحصول على جميع المستخدمين
```
GET /api/admin/users
Authorization: Bearer {admin_token}

Response:
[
  {
    "user_id": 1,
    "full_name": "أحمد السعد",
    "phone_number": "+966501234567",
    "country": "Saudi Arabia",
    "city": "الرياض",
    "wallet_balance": 5000.00,
    "wallet_pending": 0.00,
    "wallet_bonus": 0.00,
    "created_at": "2024-02-20T10:30:00Z"
  }
]
```

### Get Admin Stats / إحصائيات المدير
```
GET /api/admin/stats
Authorization: Bearer {admin_token}

Response:
{
  "totalUsers": 100,
  "totalBalance": 500000.00,
  "totalTransactions": 500
}
```

### Update User Points / تحديث نقاط المستخدم
```
PUT /api/admin/users/{userId}/points
Authorization: Bearer {admin_token}
Content-Type: application/json

Request Body:
{
  "wallet_balance": 6000.00,
  "wallet_pending": 0.00,
  "wallet_bonus": 0.00,
  "description": "تعديل إداري"
}

Response:
{
  "success": true,
  "message": "تم تحديث النقاط بنجاح"
}
```

### Get All Transactions / جميع المعاملات
```
GET /api/admin/transactions
Authorization: Bearer {admin_token}

Query Parameters:
- type: filter by type
- status: filter by status
- payment_method: filter by payment method

Response:
[
  {
    "transaction_id": 1,
    "user_id": 1,
    "type": "purchase",
    "points": 100,
    "amount": 100,
    "payment_method": "credit_card",
    "status": "completed",
    "created_at": "2024-02-20T10:30:00Z"
  }
]
```

### Get All Redeem Requests / جميع طلبات الاستبدال
```
GET /api/admin/redeem-requests
Authorization: Bearer {admin_token}

Query Parameters:
- status: filter by status
- redeem_type: filter by type

Response:
[
  {
    "redeem_id": 1,
    "user_id": 1,
    "points_used": 500,
    "redeem_type": "cash",
    "status": "pending",
    "created_at": "2024-02-20T10:30:00Z",
    "file_url": "https://example.com/proof.jpg"
  }
]
```

### Approve Redeem Request / الموافقة على طلب الاستبدال
```
PUT /api/admin/redeem-requests/{requestId}/approve
Authorization: Bearer {admin_token}
Content-Type: application/json

Request Body:
{
  "notes": "تمت الموافقة"
}

Response:
{
  "success": true,
  "message": "تمت الموافقة على الطلب"
}
```

### Reject Redeem Request / رفض طلب الاستبدال
```
PUT /api/admin/redeem-requests/{requestId}/reject
Authorization: Bearer {admin_token}
Content-Type: application/json

Request Body:
{
  "notes": "تم الرفض - وثائق غير كافية"
}

Response:
{
  "success": true,
  "message": "تم رفض الطلب"
}
```

---

## 🔒 Security Notes / ملاحظات الأمان

1. جميع الطلبات تحتاج إلى **Authorization Token** (ما عدا التسجيل والتحقق من OTP)
2. يجب استخدام **HTTPS** في الإنتاج
3. يجب التحقق من صلاحيات المستخدم في كل طلب
4. يجب التحقق من صحة البيانات المدخلة (Validation)
5. يجب حماية من SQL Injection و XSS Attacks

---

## 📝 Response Format / تنسيق الاستجابة

### Success Response / استجابة نجاح
```json
{
  "success": true,
  "data": {...},
  "message": "رسالة النجاح"
}
```

### Error Response / استجابة خطأ
```json
{
  "success": false,
  "error": "Error code",
  "message": "رسالة الخطأ"
}
```

---

## 🚀 Status Codes / رموز الحالة

- `200` - Success / نجاح
- `201` - Created / تم الإنشاء
- `400` - Bad Request / طلب خاطئ
- `401` - Unauthorized / غير مصرح
- `403` - Forbidden / محظور
- `404` - Not Found / غير موجود
- `500` - Server Error / خطأ في الخادم
