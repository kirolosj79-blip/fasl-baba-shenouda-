-- ============================================================================
-- Migration: إضافة تاريخ الميلاد لبيانات المستخدم (خادم / أمين خدمة)
-- شغّلها مرة واحدة لو قاعدة البيانات بتاعتك كانت شغالة من قبل بدون هذا العمود.
-- (لو هتشغّل ملف supabase/schema.sql بالكامل من الصفر، مش محتاج تشغّل الملف ده،
--  لأنه بقى متضمن جواه تلقائيًا).
-- ============================================================================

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
