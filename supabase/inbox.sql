-- BLOCK. clip inbox: the iPhone Shortcut drops shared Instagram clips here, so they
-- reach the Home Screen app without opening a browser. The app picks them up when it opens.
-- Run once in the Supabase SQL editor, after schema.sql.

-- The key lives in its own column (not in the synced data) and is only shown to its owner.
alter table public.block_state add column if not exists clip_key text;
alter table public.block_state add column if not exists clip_inbox jsonb not null default '{}'::jsonb;
create unique index if not exists block_state_clip_key on public.block_state (clip_key) where clip_key is not null;

-- Signed in: this user's key, made on first use.
create or replace function public.block_clip_key() returns text
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if auth.uid() is null then return null; end if;
  select clip_key into k from public.block_state where user_id = auth.uid();
  if k is null then
    k := replace(gen_random_uuid()::text, '-', '');
    insert into public.block_state (user_id, clip_key) values (auth.uid(), k)
      on conflict (user_id) do update set clip_key = coalesce(public.block_state.clip_key, excluded.clip_key)
      returning clip_key into k;
  end if;
  return k;
end $$;

-- The Shortcut (no login): adds one clip to the inbox of the row that holds this key.
-- Returns the line the Shortcut shows as a notification.
create or replace function public.block_clip_add(k text, link text, img text default null, cap text default null) returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if k is null or length(k) <> 32 then return 'BLOCK: this Shortcut has no key. Set it up again.'; end if;
  if link is null or link !~ '^https?://' or length(link) > 600 then return 'BLOCK: no link came through. Share the post again.'; end if;
  select count(*) into n from public.block_state s, jsonb_object_keys(s.clip_inbox) where s.clip_key = k;
  if n >= 100 then return 'BLOCK: open the app first, 100 clips are waiting.'; end if;
  update public.block_state
     set clip_inbox = clip_inbox || jsonb_build_object(
           (extract(epoch from clock_timestamp()) * 1000)::bigint::text || substr(md5(random()::text), 1, 4),
           jsonb_build_object('v', link, 'img', left(coalesce(img, ''), 2000), 'cap', left(coalesce(cap, ''), 4000),
                              't', (extract(epoch from now()) * 1000)::bigint))
   where clip_key = k;
  get diagnostics n = row_count;
  if n = 0 then return 'BLOCK: this Shortcut''s key is not known. Set it up again.'; end if;
  return 'Saved to BLOCK. Open the app to see it.';
end $$;

-- Signed in: clear the clips the app has saved (only those, so one shared meanwhile stays).
create or replace function public.block_clip_done(ids text[]) returns void
language sql security definer set search_path = public as $$
  update public.block_state set clip_inbox = clip_inbox - ids where user_id = auth.uid();
$$;

revoke all on function public.block_clip_key() from public;
revoke all on function public.block_clip_add(text, text, text, text) from public;
revoke all on function public.block_clip_done(text[]) from public;
grant execute on function public.block_clip_key() to authenticated;
grant execute on function public.block_clip_add(text, text, text, text) to anon, authenticated;
grant execute on function public.block_clip_done(text[]) to authenticated;
