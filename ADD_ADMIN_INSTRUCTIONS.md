# إضافة مستخدم إداري جديد
## Add Admin User Instructions

## المستخدم الجديد / New User:
- **Username:** 1
- **Password:** 1
- **Full Name:** Admin User 1

---

## الطريقة 1: استخدام Script (موصى به) / Method 1: Using Script (Recommended)

### الخطوات / Steps:

1. تأكد من أن قاعدة البيانات تعمل / Make sure database is running
2. تأكد من وجود ملف `.env` في مجلد `backend` مع بيانات الاتصال / Make sure `.env` file exists in `backend` folder with connection details
3. شغل الـ script / Run the script:

```bash
cd backend
node add_admin_script.js
```

سيقوم الـ script بـ:
- إنشاء hash لكلمة المرور "1"
- إضافة المستخدم إلى قاعدة البيانات
- أو تحديثه إذا كان موجوداً

The script will:
- Generate hash for password "1"
- Add user to database
- Or update if already exists

---

## الطريقة 2: استخدام SQL مباشرة / Method 2: Direct SQL

### الخطوات / Steps:

1. افتح قاعدة البيانات / Open database
2. شغل الـ SQL التالي / Run the following SQL:

```sql
USE naqlah_gift;

INSERT INTO admins (username, password_hash, full_name, email) 
VALUES ('1', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin User 1', 'admin1@naqlahgift.com')
ON DUPLICATE KEY UPDATE 
    password_hash = VALUES(password_hash),
    full_name = VALUES(full_name),
    email = VALUES(email);
```

**ملاحظة:** Hash كلمة المرور أعلاه هو لكلمة المرور "1"  
**Note:** The password hash above is for password "1"

---

## التحقق / Verification

بعد إضافة المستخدم، يمكنك التحقق بـ / After adding user, verify with:

```sql
SELECT * FROM admins WHERE username = '1';
```

أو تسجيل الدخول من صفحة Admin باستخدام:
- Username: 1
- Password: 1

Or login from Admin page using:
- Username: 1
- Password: 1

---

## ملاحظات مهمة / Important Notes

⚠️ **في الإنتاج، يجب تغيير كلمة المرور إلى شيء أقوى!**  
⚠️ **In production, change password to something stronger!**
