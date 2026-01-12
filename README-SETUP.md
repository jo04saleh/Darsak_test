# دليل الإعداد السريع - Darsak

## الخطوة 1: إعداد قاعدة البيانات

### خيار سريع: استخدام Supabase (مجاني)
1. اذهب إلى https://supabase.com
2. سجل دخول وأنشئ مشروع جديد
3. من Settings > Database، انسخ "Connection string" (URI)
4. استخدمه في ملف `.env`

### خيار آخر: قاعدة بيانات محلية
إذا كان لديك PostgreSQL مثبت:
```sql
CREATE DATABASE darsak;
```

## الخطوة 2: إنشاء ملف .env

أنشئ ملف `.env` في المجلد الرئيسي وأضف:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/darsak
EXPO_PUBLIC_DOMAIN=localhost:5000
PORT=5000
JWT_SECRET=your-random-secret-key-here
ADMIN_EMAIL=admin@darsak.com
ADMIN_PASSWORD=admin123
NODE_ENV=development
```

**ملاحظة:** استبدل `DATABASE_URL` بـ connection string الخاص بك

## الخطوة 3: إعداد قاعدة البيانات

```bash
# إنشاء الجداول
npm run db:push

# إنشاء مستخدم admin
npm run db:seed
```

## الخطوة 4: تشغيل التطبيق

### الطريقة 1: استخدام ملف Batch
شغّل `start-dev.bat` (نقرة مزدوجة)

### الطريقة 2: يدوياً

**نافذة 1 - السيرفر:**
```powershell
$env:NODE_ENV="development"
npm run server:dev
```

**نافذة 2 - Expo:**
```powershell
$env:EXPO_PUBLIC_DOMAIN="localhost:5000"
npx expo start --clear
```

## الوصول للتطبيق

- **Backend API:** http://localhost:5000
- **Expo DevTools:** سيظهر في Terminal بعد تشغيل `npx expo start`
- **Admin Panel:** http://localhost:5000/admin

## استكشاف الأخطاء

### خطأ: DATABASE_URL is required
- تأكد من وجود ملف `.env` في المجلد الرئيسي
- تأكد من صحة connection string

### خطأ: Connection refused
- تأكد من أن قاعدة البيانات تعمل
- تحقق من صحة بيانات الاتصال

### خطأ: Port 5000 already in use
- غير PORT في ملف `.env` إلى رقم آخر (مثل 5001)
- أو أغلق التطبيق الذي يستخدم المنفذ 5000

