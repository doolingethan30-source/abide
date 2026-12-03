-- Abide is now for people aged 16 and older (App Store age rating 16+).
-- 16 and 17 year olds still need a parent or guardian's permission, and
-- partner sharing stays adults-only. Existing accounts are not changed.
create or replace function public.check_age_rules(
  birth date, g_name text, g_email text, g_relationship text, g_consent boolean
)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if birth is null or birth < date '1900-01-01' or birth > current_date then
    raise exception 'Please enter a valid date of birth.' using errcode = '22007';
  end if;
  if public.age_years(birth) < 16 then
    raise exception 'Abide is for people aged 16 and older.' using errcode = '42501';
  end if;
  if public.age_years(birth) < 18 and not (
    coalesce(g_consent, false)
    and char_length(trim(coalesce(g_name, ''))) between 2 and 100
    and coalesce(g_email, '') ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and g_relationship in ('parent', 'guardian')
  ) then
    raise exception 'Under 18s need a parent or guardian''s permission.' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.check_age_rules(date, text, text, text, boolean) from public, anon, authenticated;
