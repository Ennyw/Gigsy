-- Run once the site that reads profile_cvs is live. Stops, changing nothing, if a
-- CV in the public columns has not been moved.
do $$
begin
  if exists (
    select 1 from public.profiles p
    where (p.cv_file_url is not null or p.cv_file_name is not null or p.cv_content is not null)
      and not exists (select 1 from public.profile_cvs c where c.user_id = p.user_id)
  ) then
    raise exception 'A CV is still only in profiles: copy it to profile_cvs first';
  end if;
end $$;

alter table public.profiles
  drop column cv_file_url, drop column cv_file_name, drop column cv_content;
