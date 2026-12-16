-- delete_account_check.sql — a user can delete only their own account, and
-- all of their data goes with it. Everything rolls back.
begin;

set local role anon;
do $$
begin
  perform delete_my_account();
  raise exception 'DELETE: anon could call delete_my_account';
exception when insufficient_privilege then null;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select delete_my_account();
reset role;

do $$
begin
  if exists (select 1 from auth.users where id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'DELETE: account still exists';
  end if;
  if exists (select 1 from applications where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'DELETE: applications were left behind';
  end if;
  if not exists (select 1 from auth.users where id <> '11111111-1111-1111-1111-111111111111') then
    raise exception 'DELETE: other accounts were removed';
  end if;
end $$;

rollback;
