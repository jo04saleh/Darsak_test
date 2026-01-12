# دليل إعداد قاعدة البيانات - Darsak

## الخيارات المتاحة:

### الخيار 1: قاعدة بيانات محلية (PostgreSQL)
إذا كان لديك PostgreSQL مثبت على جهازك:

1. أنشئ قاعدة بيانات جديدة:
```sql
CREATE DATABASE darsak;
```

2. في ملف `.env` استخدم:
```
DATABASE_URL=postgresql://username:password@localhost:5432/darsak
```

### الخيار 2: قاعدة بيانات سحابية مجانية (موصى به للتطوير)

#### أ) Supabase (مجاني)
1. اذهب إلى https://supabase.com
2. أنشئ حساب جديد
3. أنشئ مشروع جديد
4. انسخ Connection String من Settings > Database
5. استخدمه في ملف `.env`

#### ب) Neon (مجاني)
1. اذهب إلى https://neon.tech
2. أنشئ حساب جديد
3. أنشئ مشروع جديد
4. انسخ Connection String
5. استخدمه في ملف `.env`

#### ج) Railway (مجاني)
1. اذهب إلى https://railway.app
2. أنشئ حساب جديد
3. أنشئ PostgreSQL database
4. انسخ Connection String
5. استخدمه في ملف `.env`

## خطوات الإعداد:

1. أنشئ ملف `.env` في المجلد الرئيسي
2. أضف متغيرات البيئة المطلوبة
3. شغّل `npm run db:push` لإنشاء الجداول
4. شغّل `npm run db:seed` لإنشاء مستخدم admin
5. شغّل التطبيق

