-- 0014_delete_account.sql — lets a signed-in user delete their own account.
-- Every user table references auth.users with ON DELETE CASCADE, so removing
-- the auth row removes all of their applications, history, resumes, AI usage,
-- email connection and email records in one statement.

create or replace function delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'NOT_SIGNED_IN: Sign in to delete your account.';
  end if;
  -- The cascade deletes rows through tables that have write-limit triggers.
  -- Those skip when auth.uid() is null, so drop the caller's identity for the
  -- rest of this transaction: deleting your account never hits a write limit.
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
  delete from auth.users where id = me;
end;
$$;

revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
