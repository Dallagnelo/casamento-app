-- Cole tudo no SQL Editor do projeto casamento e clique em Run. Pode rodar mais de uma vez.

-- Casamento: um documento JSON por casal, compartilhado entre os membros.
create table if not exists public.casamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  estado jsonb not null default '{}'::jsonb,
  criado_por uuid not null default auth.uid() references auth.users (id) on delete cascade,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.membros (
  casamento_id uuid not null references public.casamentos (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entrou_em timestamptz not null default now(),
  primary key (casamento_id, user_id)
);
create index if not exists membros_user_idx on public.membros (user_id);
create index if not exists casamentos_criado_por_idx on public.casamentos (criado_por);

alter table public.casamentos enable row level security;
alter table public.membros enable row level security;

grant select, insert, update on public.casamentos to authenticated;
grant select, insert on public.membros to authenticated;
revoke all on public.casamentos, public.membros from anon;

drop policy if exists "membros leem o casamento" on public.casamentos;
create policy "membros leem o casamento" on public.casamentos for select to authenticated
  using (criado_por = (select auth.uid())
         or exists (select 1 from public.membros m where m.casamento_id = id and m.user_id = (select auth.uid())));
drop policy if exists "cria o próprio casamento" on public.casamentos;
create policy "cria o próprio casamento" on public.casamentos for insert to authenticated
  with check (criado_por = (select auth.uid()));
drop policy if exists "membros atualizam o casamento" on public.casamentos;
create policy "membros atualizam o casamento" on public.casamentos for update to authenticated
  using (exists (select 1 from public.membros m where m.casamento_id = id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.membros m where m.casamento_id = id and m.user_id = (select auth.uid())));

drop policy if exists "vê as próprias participações" on public.membros;
create policy "vê as próprias participações" on public.membros for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "entra no casamento que criou" on public.membros;
create policy "entra no casamento que criou" on public.membros for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.casamentos c where c.id = casamento_id and c.criado_por = (select auth.uid())));

-- Entrar pelo código de convite: precisa enxergar um casamento do qual ainda não é membro.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create or replace function privado.entrar_por_codigo(p_codigo text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_total int;
begin
  if auth.uid() is null then
    raise exception 'login necessário';
  end if;
  select id into v_id from public.casamentos where codigo = upper(trim(p_codigo));
  if v_id is null then
    raise exception 'código não encontrado';
  end if;
  select count(*) into v_total from public.membros where casamento_id = v_id;
  if v_total >= 4 and not exists (select 1 from public.membros where casamento_id = v_id and user_id = auth.uid()) then
    raise exception 'casamento já tem o máximo de pessoas';
  end if;
  insert into public.membros (casamento_id, user_id) values (v_id, auth.uid()) on conflict do nothing;
  return v_id;
end;
$$;
revoke all on function privado.entrar_por_codigo(text) from public, anon;
grant execute on function privado.entrar_por_codigo(text) to authenticated;

create or replace function public.entrar_no_casamento(p_codigo text)
returns uuid
language sql
security invoker
set search_path = ''
as $$ select privado.entrar_por_codigo(p_codigo) $$;
revoke all on function public.entrar_no_casamento(text) from public, anon;
grant execute on function public.entrar_no_casamento(text) to authenticated;

create or replace function privado.tocar_atualizado_em()
returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end; $$;
drop trigger if exists casamentos_atualizado_em on public.casamentos;
create trigger casamentos_atualizado_em before update on public.casamentos
  for each row execute function privado.tocar_atualizado_em();

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'casamentos') then
    alter publication supabase_realtime add table public.casamentos;
  end if;
end $$;
