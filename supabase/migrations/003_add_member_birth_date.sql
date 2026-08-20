-- ============================================================================
-- Migration: إضافة تاريخ ميلاد المخدوم
-- شغّلها مرة واحدة لو قاعدة البيانات بتاعتك كانت شغالة من قبل بدون هذا العمود.
-- (لو هتشغّل ملف supabase/schema.sql بالكامل من الصفر، مش محتاج تشغّل الملف ده).
-- ============================================================================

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
