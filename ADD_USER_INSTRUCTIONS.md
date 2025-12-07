# إضافة مستخدم عادي جديد
## Add Normal User Instructions

## المستخدم الجديد / New User:
- **Phone/Email:** 2
- **Password:** 2
- **Full Name:** User 2
- **Wallet Balance:** 5000.00 SNGP (trial points)

---

## الطريقة 1: استخدام Script (موصى به) / Method 1: Using Script (Recommended)

### الخطوات / Steps:

1. تأكد من أن قاعدة البيانات تعمل / Make sure database is running
2. تأكد من وجود ملف `.env` في مجلد `backend` مع بيانات الاتصال / Make sure `.env` file exists in `backend` folder with connection details
3. شغل الـ script / Run the script:

```bash
cd backend
node add_user_script.js
```

سيقوم الـ script بـ:
- إنشاء hash لكلمة المرور "2"
- إضافة المستخدم إلى قاعدة البيانات
- إعطاء المستخدم 5000 نقطة ترحيبية
- أو تحديثه إذا كان موجوداً

The script will:
- Generate hash for password "2"
- Add user to database
- Give user 5000 trial points
- Or update if already exists

---

## الطريقة 2: استخدام SQL مباشرة / Method 2: Direct SQL

### الخطوات / Steps:

1. افتح قاعدة البيانات / Open database
2. شغل الـ SQL التالي / Run the following SQL:

```sql
USE naqlah_gift;

INSERT INTO users (full_name, phone_number, country, city, password_hash, wallet_balance) 
VALUES ('User 2', '2', 'Sudan', 'Khartoum', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 5000.00)
ON DUPLICATE KEY UPDATE 
    password_hash = VALUES(password_hash),
    wallet_balance = VALUES(wallet_balance);
```

**ملاحظة:** Hash كلمة المرور أعلاه هو لكلمة المرور "2"  
**Note:** The password hash above is for password "2"

---

## تسجيل الدخول / Login

بعد إضافة المستخدم، يمكنك تسجيل الدخول من الصفحة الرئيسية باستخدام:
- **Phone/Email:** 2
- **Password:** 2

After adding user, you can login from main page using:
- **Phone/Email:** 2
- **Password:** 2

---

## Demo Mode

إذا لم يكن الـ backend يعمل، الكود يدعم demo mode:
- Phone/Email: `2`
- Password: `2`

If backend is not running, code supports demo mode:
- Phone/Email: `2`
- Password: `2`

---

## ملاحظات مهمة / Important Notes

⚠️ **في الإنتاج، يجب تغيير كلمة المرور إلى شيء أقوى!**  
⚠️ **In production, change password to something stronger!**

⚠️ **Phone number "2" هو رقم تجريبي فقط!**  
⚠️ **Phone number "2" is for testing only!**
