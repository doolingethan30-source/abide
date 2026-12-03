-- Public-domain translations bundled in the app (Berean Standard Bible,
-- World English Bible, American Standard Version, Bible in Basic English).
-- The Berean Standard Bible is the default for new accounts.
alter table public.profiles drop constraint if exists profiles_translation_check;
alter table public.profiles
  add constraint profiles_translation_check
  check (translation in ('BSB', 'WEB', 'ASV', 'BBE', 'NIV', 'NLT', 'ESV', 'MSG', 'TPT'));
alter table public.profiles alter column translation set default 'BSB';
-- Nobody has chosen a translation yet before launch; move the old default over.
update public.profiles set translation = 'BSB' where translation = 'WEB';
