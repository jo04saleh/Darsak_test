# تعليمات الإعداد - Darsak

## الخطوة 1: إعداد قاعدة البيانات

### أ) استخدام Supabase (موصى به - مجاني وسهل)

1. اذهب إلى: https://supabase.com
2. اضغط "Start your project" أو "Sign in"
3. أنشئ حساب جديد (يمكن استخدام GitHub)
4. اضغط "New Project"
5. اختر اسم للمشروع واختر منطقة قريبة
6. أدخل كلمة مرور للقاعدة (احفظها!)
7. انتظر حتى ينتهي الإعداد (دقيقة أو دقيقتين)
8. بعد اكتمال الإعداد:
   - اضغط على "Settings" (الترس) في القائمة الجانبية
   - اضغط على "Database"
   - ابحث عن "Connection string" أو "Connection pooling"
   - اختر "URI" وانسخ النص
   - سيكون شكله: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`

### ب) استخدام قاعدة بيانات محلية

إذا كان لديك PostgreSQL مثبت:

1. افتح PostgreSQL (pgAdmin أو psql)
2. أنشئ قاعدة بيانات:
   ```sql
   CREATE DATABASE darsak;
   ```
3. استخدم connection string:
   ```
   postgresql://username:password@localhost:5432/darsak
   ```
   (استبدل username و password بقيمك)

## الخطوة 2: تحديث ملف .env

1. افتح ملف `.env` في المجلد الرئيسي
2. استبدل `DATABASE_URL` بالـ connection string الذي نسخته
3. احفظ الملف

مثال:
```env
DATABASE_URL=postgresql://postgres:yourpassword@db.xxxxx.supabase.co:5432/postgres
```

## الخطوة 3: إنشاء الجداول

بعد تحديث `.env`، شغّل:

```powershell
npm run db:push
```

هذا سينشئ جميع الجداول في قاعدة البيانات.

## الخطوة 4: إنشاء مستخدم Admin

```powershell
npm run db:seed
```

هذا سينشئ مستخدم admin بالبيانات من ملف `.env`:
- Email: admin@darsak.com (أو ما وضعته في ADMIN_EMAIL)
- Password: admin123 (أو ما وضعته في ADMIN_PASSWORD)

## الخطوة 5: تشغيل التطبيق

### الطريقة السهلة:
شغّل ملف `start-dev.bat` (نقرة مزدوجة)

### الطريقة اليدوية:

**نافذة PowerShell 1 - السيرفر:**
```powershell
$env:NODE_ENV="development"
npm run server:dev
```

**نافذة PowerShell 2 - Expo:**
```powershell
$env:EXPO_PUBLIC_DOMAIN="localhost:5000"
npx expo start --clear
```

## الوصول للتطبيق

- **Backend API:** http://localhost:5000
- **Admin Panel:** http://localhost:5000/admin
- **Expo DevTools:** سيظهر رابط في Terminal بعد تشغيل Expo

## استكشاف الأخطاء

### خطأ: "DATABASE_URL environment variable is required"
- تأكد من وجود ملف `.env` في المجلد الرئيسي
- تأكد من أن السطر يبدأ بـ `DATABASE_URL=` بدون مسافات

### خطأ: "Connection refused" أو "timeout"
- تحقق من صحة connection string
- تأكد من أن قاعدة البيانات تعمل (للمحلية)
- تحقق من إعدادات Firewall (للسحابية)

### خطأ: "relation does not exist"
- شغّل `npm run db:push` لإنشاء الجداول

### خطأ: Port 5000 already in use
- غير `PORT=5001` في ملف `.env`
- أو أغلق التطبيق الذي يستخدم المنفذ 5000

## ملاحظات

- ملف `.env` يحتوي على معلومات حساسة - لا ترفعه على GitHub!
- يمكنك تغيير بيانات admin من ملف `.env` قبل تشغيل `npm run db:seed`
- JWT_SECRET يجب أن يكون عشوائياً في الإنتاج

