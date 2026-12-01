# Admin setup

Admin access is a row in `public.admins` (migration `0034_security_hardening.sql`). The account must
exist first: invite it in Supabase under **Authentication > Users**.

## First admin on a new database

Either set the email before running the migrations:

```sql
alter database postgres set app.first_admin_email = 'name@example.com';
```

or run this once in the SQL editor after the migrations:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'name@example.com'
on conflict do nothing;
```

## Adding or removing an admin later

```sql
-- add
insert into public.admins (user_id) select id from auth.users where email = 'name@example.com' on conflict do nothing;
-- remove
delete from public.admins where user_id = (select id from auth.users where email = 'name@example.com');
```

The live database already has its admin row, so none of this needs to run there.
