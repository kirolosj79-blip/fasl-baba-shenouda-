-- ============================================================================
-- فصل البابا شنودة — خدمة خامسة وسادسة ابتدائي بنين
-- Database Schema + Row Level Security
-- شغّل الملف ده كامل في Supabase SQL Editor (مرة واحدة بس، على مشروع جديد)
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1) profiles: صف واحد لكل مستخدم (Owner أو Servant)، مربوط بـ auth.users
-- --------------------------------------------------------------------------
create type user_role as enum ('owner', 'servant');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  birth_date date,
  role user_role not null default 'servant',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint birth_date_not_future check (birth_date is null or birth_date <= current_date)
);

-- لو الجدول كان موجود قبل كده من نسخة سابقة، ضيف العمود ده بأمان
alter table public.profiles add column if not exists birth_date date;
do $$
begin
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_name = 'birth_date_not_future' and table_name = 'profiles'
  ) then
    alter table public.profiles
      add constraint birth_date_not_future check (birth_date is null or birth_date <= current_date);
  end if;
end $$;

comment on table public.profiles is 'بيانات المستخدمين: أمين الخدمة (owner) والخدام (servant)';

-- --------------------------------------------------------------------------
-- 2) service_settings: إعدادات الخدمة (اسم الفصل، الوصف، اللوجو...) صف واحد
-- --------------------------------------------------------------------------
create table if not exists public.service_settings (
  id int primary key default 1,
  class_name text not null default 'فصل البابا شنودة',
  service_name text not null default 'خدمة خامسة وسادسة ابتدائي بنين',
  description text,
  logo_url text,
  contact_phone text,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id),
  constraint single_row check (id = 1)
);

insert into public.service_settings (id, class_name, service_name)
values (1, 'فصل البابا شنودة', 'خدمة خامسة وسادسة ابتدائي بنين')
on conflict (id) do nothing;

-- --------------------------------------------------------------------------
-- 3) members: بيانات المخدومين
-- --------------------------------------------------------------------------
create type study_year as enum ('خامسة ابتدائي', 'سادسة ابتدائي');

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  study_year study_year not null,
  birth_date date,
  phone text,
  father_phone text,
  mother_phone text,
  address text,
  hobbies text,
  favorites text,
  notes text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  constraint member_birth_date_not_future check (birth_date is null or birth_date <= current_date)
);

-- لو الجدول كان موجود قبل كده من نسخة سابقة، ضيف العمود ده بأمان
alter table public.members add column if not exists birth_date date;
do $$
begin
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_name = 'member_birth_date_not_future' and table_name = 'members'
  ) then
    alter table public.members
      add constraint member_birth_date_not_future check (birth_date is null or birth_date <= current_date);
  end if;
end $$;

create index if not exists members_created_by_idx on public.members(created_by);
create index if not exists members_study_year_idx on public.members(study_year);
create index if not exists members_full_name_idx on public.members using gin (to_tsvector('simple', full_name));

-- --------------------------------------------------------------------------
-- 4) member_custom_fields: تصنيفات إضافية ديناميكية لكل مخدوم
-- --------------------------------------------------------------------------
create table if not exists public.member_custom_fields (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  label text not null,
  value text not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists custom_fields_member_idx on public.member_custom_fields(member_id);

-- --------------------------------------------------------------------------
-- 5) audit_log: سجل العمليات المهمة
-- --------------------------------------------------------------------------
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  actor_name text not null,
  action text not null, -- login | create_member | update_member | delete_member | create_servant | update_servant
  details text not null,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_created_idx on public.audit_log(created_at desc);

-- ============================================================================
-- Helper functions (SECURITY DEFINER) — عشان نعرف دور المستخدم من غير ما نعمل
-- recursion في RLS policies
-- ============================================================================
create or replace function public.current_user_role()
returns user_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_owner()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select role = 'owner' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_active_user()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_active from public.profiles where id = auth.uid()), false);
$$;

-- ============================================================================
-- updated_at triggers
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger members_set_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.service_settings enable row level security;
alter table public.members enable row level security;
alter table public.member_custom_fields enable row level security;
alter table public.audit_log enable row level security;

-- ---------------------------- profiles -------------------------------------
-- كل مستخدم مسجّل دخول يقدر يشوف كل الـprofiles (عشان أسماء الخدام تظهر في
-- الجداول والفلاتر)، لكن التعديل والإضافة والحذف للـOwner بس.
-- كل مستخدم يشوف بروفايله بس، وأمين الخدمة يشوف الكل. الخدام ميقدروش يشوفوا
-- بيانات بعض حتى عن طريق تعديل الـID في الطلب مباشرة — القاعدة دي على مستوى
-- الـDatabase نفسه، مش بس إخفاء في الواجهة.
create policy "profiles_select_owner_or_self"
  on public.profiles for select
  to authenticated
  using (public.is_owner() or id = auth.uid());

create policy "profiles_insert_owner_only"
  on public.profiles for insert
  to authenticated
  with check (public.is_owner());

create policy "profiles_update_owner_or_self"
  on public.profiles for update
  to authenticated
  using (public.is_owner() or id = auth.uid())
  with check (public.is_owner() or (id = auth.uid() and role = (select role from public.profiles where id = auth.uid())));

create policy "profiles_delete_owner_only"
  on public.profiles for delete
  to authenticated
  using (public.is_owner());

-- ------------------------- service_settings ---------------------------------
create policy "settings_select_authenticated"
  on public.service_settings for select
  to authenticated
  using (true);

create policy "settings_update_owner_only"
  on public.service_settings for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- ------------------------------ members -------------------------------------
-- SELECT: الـOwner يشوف الكل. الخادم يشوف بس السجلات اللي هو created_by فيها.
create policy "members_select_own_or_owner"
  on public.members for select
  to authenticated
  using (
    public.is_active_user()
    and (public.is_owner() or created_by = auth.uid())
  );

-- INSERT: أي حد مسجل دخول ونشط يقدر يضيف، بشرط created_by = نفسه
create policy "members_insert_own"
  on public.members for insert
  to authenticated
  with check (
    public.is_active_user()
    and created_by = auth.uid()
  );

-- UPDATE: الخادم يعدّل بس بتاعه، الـOwner يعدّل أي حاجة
create policy "members_update_own_or_owner"
  on public.members for update
  to authenticated
  using (
    public.is_active_user()
    and (public.is_owner() or created_by = auth.uid())
  )
  with check (
    public.is_owner() or created_by = auth.uid()
  );

-- DELETE: الخادم يحذف بس بتاعه، الـOwner يحذف أي حاجة (كما هو مطلوب بالسبيك)
create policy "members_delete_own_or_owner"
  on public.members for delete
  to authenticated
  using (
    public.is_active_user()
    and (public.is_owner() or created_by = auth.uid())
  );

-- ------------------------ member_custom_fields ------------------------------
-- نفس منطق members: مربوطة بالـmember_id، والصلاحية بترجع لصاحب المخدوم
create policy "custom_fields_select_own_or_owner"
  on public.member_custom_fields for select
  to authenticated
  using (
    public.is_owner()
    or exists (
      select 1 from public.members m
      where m.id = member_id and m.created_by = auth.uid()
    )
  );

create policy "custom_fields_insert_own_or_owner"
  on public.member_custom_fields for insert
  to authenticated
  with check (
    created_by = auth.uid()
    and (
      public.is_owner()
      or exists (
        select 1 from public.members m
        where m.id = member_id and m.created_by = auth.uid()
      )
    )
  );

create policy "custom_fields_delete_own_or_owner"
  on public.member_custom_fields for delete
  to authenticated
  using (
    public.is_owner()
    or exists (
      select 1 from public.members m
      where m.id = member_id and m.created_by = auth.uid()
    )
  );

-- -------------------------------- audit_log ---------------------------------
-- الكل (المسجلين) يقدر يضيف حدث خاص بيه، لكن القراءة للـOwner بس
create policy "audit_log_select_owner_only"
  on public.audit_log for select
  to authenticated
  using (public.is_owner());

create policy "audit_log_insert_authenticated"
  on public.audit_log for insert
  to authenticated
  with check (actor_id = auth.uid());

-- ============================================================================
-- Auto-create profile row when a new auth user is created
-- (يستخدمه الـOwner عن طريق Admin API عند إضافة خادم جديد — راجع
--  src/lib/actions/servants.ts)
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', 'مستخدم جديد'),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'servant')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- أول حساب Owner: بعد ما تعمل Sign Up (أو تضيف مستخدم) من Supabase Auth
-- بإيميل زي owner@faslbabashenouda.local، شغّل السطر ده وغيّر الـusername/الاسم:
--
-- update public.profiles
-- set role = 'owner', username = 'owner', full_name = 'أمين الخدمة'
-- where id = '<USER-UUID-FROM-AUTH-USERS-TABLE>';
-- ============================================================================
