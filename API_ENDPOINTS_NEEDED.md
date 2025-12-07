# نقاط الربط المطلوبة - Backend API Endpoints
# Required API Endpoints for Backend Integration

## 📋 ملخص / Summary

هذا المستند يحتوي على جميع نقاط الربط (API Endpoints) المطلوبة لربط الواجهة الأمامية مع الخادم.

This document contains all required API endpoints for frontend-backend integration.

---

## 🔐 المصادقة / Authentication

### User Authentication
```
POST /api/users/register
Body: {
  full_name: string,
  phone_number: string,
  country: string,
  city: string,
  password_hash: string
}
Response: {
  user_id: int,
  message: string
}

POST /api/users/verify-otp
Body: {
  user_id: int,
  phone_number: string,
  otp_code: string
}
Response: {
  token: string,
  user_id: int,
  full_name: string
}

POST /api/users/resend-otp
Body: {
  phone_number: string
}
Response: {
  message: string
}
```

### Admin Authentication
```
POST /api/admin/login
Body: {
  username: string,
  password: string
}
Response: {
  token: string,
  adminName: string
}
```

---

## 👤 المستخدمون / Users

### Wallet Operations
```
GET /api/users/{user_id}/wallet
Headers: Authorization: Bearer {token}
Response: {
  wallet_balance: decimal,
  wallet_pending: decimal,
  wallet_bonus: decimal
}

POST /api/users/add-trial-points
Headers: Authorization: Bearer {token}
Body: {
  user_id: int,
  points: int (5000),
  description: string
}
Response: {
  success: boolean,
  message: string
}

POST /api/users/purchase-points
Headers: Authorization: Bearer {token}
Body: {
  user_id: int,
  points: int,
  amount: decimal,
  bonus: int,
  payment_method: string
}
Response: {
  success: boolean,
  new_balance: decimal,
  message: string
}
```

### Transactions
```
GET /api/users/{user_id}/transactions
Headers: Authorization: Bearer {token}
Response: [
  {
    transaction_id: int,
    type: string,
    points: decimal,
    amount: decimal,
    description: string,
    created_at: timestamp
  }
]
```

---

## 💰 المعاملات / Transactions

```
POST /api/transactions/create
Headers: Authorization: Bearer {token}
Body: {
  user_id: int,
  type: string (purchase|bonus|admin_adjustment|redeem),
  points: decimal,
  amount: decimal,
  payment_method: string,
  status: string,
  description: string
}
Response: {
  transaction_id: int,
  success: boolean
}
```

---

## 🎁 طلبات الاستبدال / Redemption Requests

### User Side
```
POST /api/redeem-requests/create
Headers: Authorization: Bearer {token}
Body: {
  user_id: int,
  points_used: int,
  redeem_type: string (cash|gift|credit|transfer),
  recipient_name: string (optional),
  recipient_phone: string (optional),
  recipient_address: string (optional),
  file_url: string (optional),
  notes: string (optional)
}
Response: {
  redeem_id: int,
  success: boolean,
  message: string
}
```

### Admin Side
```
GET /api/admin/redeem-requests
Headers: Authorization: Bearer {admin_token}
Response: [
  {
    redeem_id: int,
    user_id: int,
    points_used: int,
    redeem_type: string,
    status: string,
    created_at: timestamp,
    completed_at: timestamp,
    file_url: string,
    notes: string
  }
]

PUT /api/admin/redeem-requests/{redeem_id}
Headers: Authorization: Bearer {admin_token}
Body: {
  status: string (approved|rejected),
  notes: string (optional)
}
Response: {
  success: boolean,
  message: string
}
```

---

## 📊 لوحة التحكم / Admin Dashboard

```
GET /api/admin/users
Headers: Authorization: Bearer {admin_token}
Response: [
  {
    user_id: int,
    full_name: string,
    phone_number: string,
    country: string,
    city: string,
    wallet_balance: decimal,
    wallet_pending: decimal,
    wallet_bonus: decimal,
    created_at: timestamp
  }
]

GET /api/admin/stats
Headers: Authorization: Bearer {admin_token}
Response: {
  totalUsers: int,
  totalBalance: decimal,
  totalTransactions: int
}

PUT /api/admin/users/{user_id}/points
Headers: Authorization: Bearer {admin_token}
Body: {
  wallet_balance: decimal,
  wallet_pending: decimal,
  wallet_bonus: decimal,
  description: string
}
Response: {
  success: boolean,
  message: string
}

GET /api/admin/transactions
Headers: Authorization: Bearer {admin_token}
Query Params: ?type=&status=&payment_method=
Response: [
  {
    transaction_id: int,
    user_id: int,
    type: string,
    points: decimal,
    amount: decimal,
    payment_method: string,
    status: string,
    created_at: timestamp
  }
]
```

---

## 📁 رفع الملفات / File Upload

```
POST /api/upload
Headers: Authorization: Bearer {token}
Body: FormData {
  file: File
}
Response: {
  file_url: string,
  success: boolean
}
```

---

## 🔒 متطلبات الأمان / Security Requirements

1. **JWT Tokens:** جميع الطلبات تحتاج إلى token (ما عدا Register و Login)
2. **Password Hashing:** يجب تشفير كلمات المرور باستخدام bcrypt
3. **CORS:** إعداد CORS للسماح للواجهة الأمامية
4. **Validation:** التحقق من جميع البيانات المدخلة
5. **Rate Limiting:** تحديد عدد الطلبات لكل مستخدم

---

## 📝 ملاحظات / Notes

- جميع التواريخ بصيغة ISO 8601 أو MySQL TIMESTAMP
- جميع المبالغ بصيغة DECIMAL(10,2)
- جميع الأرقام صحيحة (INT)
- حالة الخطأ: HTTP Status 400/401/403/500 مع رسالة خطأ
- حالة النجاح: HTTP Status 200/201 مع البيانات

---

**جاهز للتنفيذ في Backend**

**Ready for Backend Implementation**
