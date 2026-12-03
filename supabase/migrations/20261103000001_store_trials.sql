-- Premium's free trial now comes from the app stores (a 7-day free trial on
-- each plan). The server-timed "free week" is retired: the app can no longer
-- start one. Any free week already running keeps working until it ends,
-- because has_premium() still honours existing rows.
revoke execute on function public.start_trial() from authenticated;
