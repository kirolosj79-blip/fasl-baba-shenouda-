# نظام فصل البابا شنودة — خدمة خامسة وسادسة ابتدائي بنين

نظام داخلي لإدارة بيانات المخدومين، مبني بـ **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Supabase**.

الهوية البصرية: **أسود + ذهبي + سماوي فاتح**، RTL كامل، عربي مصري.

---

## 1) الخطوات الأساسية لتشغيل المشروع

### أ) إنشاء مشروع Supabase

1. اعمل حساب / سجّل دخول على [supabase.com](https://supabase.com) واعمل **New Project**.
2. من **Project Settings → API** هتلاقي:
   - `Project URL`
   - `anon public key`
   - `service_role key` (ده سري جدًا — منستخدمهوش في المتصفح أبدًا)

### ب) تجهيز قاعدة البيانات

1. افتح **SQL Editor** في لوحة تحكم Supabase.
2. افتح ملف `supabase/schema.sql` من المشروع، انسخ محتواه كامل، الصقه في الـSQL Editor، واضغط **Run**.
   - الملف ده بينشئ الجداول، الـTriggers، وأهم حاجة: **Row Level Security policies** اللي بتمنع أي خادم من شوفان بيانات خادم تاني على مستوى قاعدة البيانات نفسها، مش بس إخفاء في الواجهة.

### ج) إعداد المتغيرات البيئية

1. انسخ `.env.example` باسم `.env.local`.
2. حط فيه القيم اللي جبتها من Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

> `SUPABASE_SERVICE_ROLE_KEY` بيتستخدم فقط جوه **Server Actions** (على السيرفر) عشان أمين الخدمة يقدر يضيف حسابات خدام جداد. متحطهوش في أي كود بيشتغل في المتصفح.

### د) تثبيت المكتبات وتشغيل المشروع محليًا

```bash
npm install
npm run dev
```

هيفتح على `http://localhost:3000`.

---

## 2) إنشاء أول حساب Owner (أمين الخدمة)

النظام مفيهوش صفحة "تسجيل" عامة (Privacy)، فأول حساب Owner بينعمل يدويًا:

1. من لوحة تحكم Supabase: **Authentication → Users → Add User**.
   - Email: `owner@faslbabashenouda.local`
   - Password: اختار كلمة سر قوية
   - فعّل **Auto Confirm User**
2. بعد ما يتعمل الحساب، هيتعمل له تلقائيًا صف في جدول `profiles` (بسبب الـTrigger)، لكن بدور `servant` افتراضيًا.
3. روح لـ**SQL Editor** وشغّل (غيّر الـUUID من جدول `auth.users`):

```sql
update public.profiles
set role = 'owner', username = 'owner', full_name = 'أمين الخدمة'
where id = '<USER-UUID>';
```

4. دلوقتي تقدر تسجل دخول في النظام بـ:
   - اسم المستخدم: `owner`
   - كلمة السر: اللي اخترتها فوق

بعد كده، أي خادم جديد أمين الخدمة بيضيفه من صفحة **"الخدام"** جوه النظام نفسه (مفيش داعي ترجع لـSupabase تاني).

---

## 3) السيناريو اللي لازم تختبره قبل ما تعتبر المشروع جاهز

1. سجّل دخول كـ `owner` → روح "الخدام" → ضيف خادم `servant1`.
2. اعمل تسجيل خروج، وسجّل دخول بـ`servant1` → ضيف مخدوم.
3. لازم المخدوم يظهر لـ`servant1`.
4. سجّل دخول كـ`owner` → لازم يظهر له نفس المخدوم في "كل المخدومين".
5. ارجع لـ`owner` → ضيف خادم `servant2` → سجّل دخول بيه.
6. `servant2` **لازم ميشوفش** مخدوم `servant1` خالص (حتى لو حاول يجيب الـID بتاعه مباشرة — الحماية على مستوى الـDatabase مش بس الواجهة).
7. `owner` يقدر يشوف الاتنين مع بعض.

---

## 4) بنية المشروع

```
supabase/schema.sql        → الجداول + RLS policies (الخطوة الأهم أمنيًا)
src/middleware.ts          → حماية كل الصفحات، تحويل لصفحة الدخول لو مفيش جلسة
src/lib/supabase/          → عملاء Supabase (browser / server / admin)
src/lib/actions/           → Server Actions: CRUD مخدومين، خدام، إعدادات، سجل عمليات
src/lib/validations.ts     → Zod schemas + رسائل خطأ عربي
src/app/login/             → صفحة الدخول
src/app/(dashboard)/       → كل صفحات النظام بعد تسجيل الدخول (محمية بالـmiddleware)
src/components/            → مكونات الواجهة (نماذج، جداول، بطاقات، تشارتس...)
```

---

## 5) نقاط أمان مهمة اتطبقت

- **Row Level Security** على مستوى Postgres: كل استعلام بيتفلتر تلقائيًا حسب هوية المستخدم، مش الواجهة.
- الـ`SUPABASE_SERVICE_ROLE_KEY` موجود بس في كود السيرفر (`src/lib/supabase/server.ts` → `createAdminClient`) ومبيتبعتش للمتصفح أبدًا.
- كل عملية إضافة/تعديل/حذف بتتحقق من هوية المستخدم على السيرفر (Server Actions) قبل ما تنفذ، مش بس بإخفاء الأزرار.
- كل مخدوم مربوط بـ`created_by`، وكل تعديل بيتسجل فيه `updated_by` و`updated_at`.
- سجل عمليات (Audit Log) بيسجل تسجيل الدخول، الإضافة، التعديل، الحذف، وإدارة الخدام — يظهر لأمين الخدمة بس.

---

## 6) للنشر (Deployment)

المشروع جاهز للنشر على **Vercel**:

1. ادفع الكود على GitHub.
2. من Vercel: **New Project** → اختار الريبو.
3. ضيف الـEnvironment Variables التلاتة (زي `.env.local`) في إعدادات المشروع على Vercel.
4. Deploy.

> تأكد إن Supabase Auth → **Site URL** و**Redirect URLs** متظبطين على دومين النشر بتاعك.
