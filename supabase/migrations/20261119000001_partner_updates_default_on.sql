-- "Let them know when I log" is now on by default for new partner links.
-- It only fires when she logs her mood or symptoms AND shares that with him,
-- and the note never says what she logged. Existing choices are kept.
alter table public.partner_shares alter column notify_partner set default true;
