-- 履歷原檔：私有儲存空間 resume-files。在 Supabase SQL Editor 執行，可重複執行。
-- 要先跑過 schema.sql、admin.sql（要有 public.profiles、public.is_staff()）。
-- 規則：實習生、主管、管理員可以上傳、開啟、刪除；總監與未登入的人都不行。檔名是亂數，不含姓名。
-- 不會自動刪除；在系統刪除候選人、換檔或按「刪除」時會一併刪檔。

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resume-files', 'resume-files', false, 20971520, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists resume_files_insert on storage.objects;
create policy resume_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'resume-files' and public.is_staff());

drop policy if exists resume_files_select on storage.objects;
create policy resume_files_select on storage.objects for select to authenticated
  using (bucket_id = 'resume-files' and public.is_staff());

drop policy if exists resume_files_delete on storage.objects;
create policy resume_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'resume-files' and public.is_staff());
