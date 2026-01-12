# 📱 Darsak - تطبيق دارسك

تطبيق ذكي لإدارة الدراسة الجامعية مع نظام البطاقات التعليمية والاختبارات.

## 🚀 البدء السريع

### المتطلبات
- Node.js (v18 أو أحدث)
- قاعدة بيانات PostgreSQL (محلية أو سحابية)

### الإعداد السريع

#### الخطوة 1: تثبيت الحزم
```bash
npm install
```

#### الخطوة 2: إعداد قاعدة البيانات

**الخيار أ: Supabase (موصى به - مجاني)**
1. اذهب إلى https://supabase.com وأنشئ حساب
2. أنشئ مشروع جديد
3. من Settings > Database، انسخ Connection String (URI)
4. افتح ملف `.env` واستبدل `DATABASE_URL` بالـ connection string

**الخيار ب: قاعدة بيانات محلية**
- ثبت PostgreSQL وأنشئ قاعدة بيانات `darsak`
- حدّث `DATABASE_URL` في `.env`

#### الخطوة 3: إنشاء الجداول
```bash
npm run db:push
```

#### الخطوة 4: إنشاء مستخدم Admin
```bash
npm run db:seed
```

#### الخطوة 5: تشغيل التطبيق

**الطريقة السهلة:**
```bash
# Windows
start-dev.bat

# أو PowerShell
.\start-dev.bat
```

**الطريقة اليدوية:**
```bash
# Terminal 1 - Backend
npm run server:dev

# Terminal 2 - Frontend
npx expo start
```

## 📁 هيكل المشروع

```
├── client/          # React Native/Expo frontend
├── server/          # Express.js backend
├── shared/          # Shared types and schema
└── assets/          # Images and static files
```

## 🛠️ الأوامر المتاحة

```bash
# Development
npm run server:dev      # Start backend server
npm run expo:dev        # Start Expo dev server

# Database
npm run db:push         # Create/update database tables
npm run db:seed         # Create admin user

# Build
npm run server:build    # Build backend for production
npm run expo:static:build # Build Expo for production
```

## 📚 الملفات المهمة

- `ابدأ-هنا.md` - دليل سريع بالعربية
- `setup-supabase.md` - إعداد Supabase خطوة بخطوة
- `SETUP-INSTRUCTIONS.md` - دليل شامل
- `.env` - ملف الإعدادات (يجب إنشاؤه)

## 🔐 متغيرات البيئة (.env)

```env
DATABASE_URL=postgresql://user:pass@host:5432/db
EXPO_PUBLIC_DOMAIN=localhost:5000
PORT=5000
JWT_SECRET=your-secret-key
ADMIN_EMAIL=admin@darsak.com
ADMIN_PASSWORD=admin123
NODE_ENV=development
```

## 🌐 الوصول للتطبيق

- **Backend API**: http://localhost:5000
- **Admin Panel**: http://localhost:5000/admin
- **Expo DevTools**: سيظهر في Terminal

## ❓ استكشاف الأخطاء

### خطأ: DATABASE_URL is required
- تأكد من وجود ملف `.env`
- تحقق من صحة connection string

### خطأ: ECONNREFUSED
- تحقق من أن قاعدة البيانات تعمل
- تحقق من صحة بيانات الاتصال

### خطأ: Port 5000 in use
- غير `PORT` في `.env` إلى رقم آخر

## 📖 المزيد من المعلومات

راجع الملفات:
- `ابدأ-هنا.md` - للبدء السريع
- `setup-supabase.md` - لإعداد Supabase
- `SETUP-INSTRUCTIONS.md` - للدليل الشامل

## 📝 ملاحظات

- ملف `.env` يحتوي على معلومات حساسة - لا ترفعه على GitHub
- استخدم `JWT_SECRET` عشوائي في الإنتاج
- Supabase يوفر 500MB مجاناً (كافي للتطوير)

