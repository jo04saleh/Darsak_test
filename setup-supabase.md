# إعداد Supabase - خطوة بخطوة

## الخطوة 1: إنشاء حساب Supabase

1. اذهب إلى: **https://supabase.com**
2. اضغط على **"Start your project"** أو **"Sign in"**
3. اختر **"Sign up with GitHub"** (أو أي طريقة أخرى)
4. امنح الصلاحيات المطلوبة

## الخطوة 2: إنشاء مشروع جديد

1. بعد تسجيل الدخول، اضغط على **"New Project"**
2. املأ البيانات:
   - **Name**: Darsak (أو أي اسم تريده)
   - **Database Password**: اختر كلمة مرور قوية واحفظها!
   - **Region**: اختر الأقرب لك (مثلاً: Southeast Asia)
3. اضغط **"Create new project"**
4. انتظر حتى يكتمل الإعداد (2-3 دقائق)

## الخطوة 3: الحصول على Connection String

1. بعد اكتمال الإعداد، اضغط على **⚙️ Settings** (في القائمة الجانبية)
2. اضغط على **"Database"** من القائمة
3. ابحث عن قسم **"Connection string"** أو **"Connection pooling"**
4. اختر **"URI"** من القائمة المنسدلة
5. انسخ النص - سيكون شكله:
   ```
   postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-xxxxx.pooler.supabase.com:6543/postgres
   ```
   أو
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```

## الخطوة 4: تحديث ملف .env

1. افتح ملف `.env` في مجلد المشروع
2. استبدل السطر:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/darsak
   ```
   
   بـ connection string الذي نسخته من Supabase
   
   **مهم:** استبدل `[YOUR-PASSWORD]` بكلمة المرور التي اخترتها عند إنشاء المشروع

3. احفظ الملف

## الخطوة 5: إنشاء الجداول

بعد تحديث `.env`، شغّل:

```powershell
npm run db:push
```

إذا نجح الأمر، ستظهر رسالة نجاح.

## الخطوة 6: إنشاء مستخدم Admin

```powershell
npm run db:seed
```

## الخطوة 7: تشغيل التطبيق

```powershell
# نافذة 1
npm run server:dev

# نافذة 2
npx expo start
```

أو استخدم: `start-dev.bat`

---

## ملاحظات مهمة:

- **كلمة المرور**: احفظها في مكان آمن
- **Connection String**: لا تشاركه مع أحد
- **الحد المجاني**: Supabase يوفر 500MB قاعدة بيانات مجاناً (كافي للتطوير)

