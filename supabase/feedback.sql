-- Таблиця зворотного зв'язку: «Якої функції вам не вистачає?»
-- Запустити один раз у Supabase → SQL Editor.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  user_email text,
  user_role text,
  message text not null check (char_length(message) between 5 and 2000),
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

-- Користувач може лише ДОДАТИ свій відгук. Читати відгуки (свої чи чужі)
-- через сайт не можна — ти бачиш їх у Supabase → Table Editor → feedback.
drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own"
  on public.feedback
  for insert
  to authenticated
  with check (user_id = auth.uid());
