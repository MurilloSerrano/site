-- =============================================================================
-- AutoPilot AI — esquema inicial multi-tenant
-- -----------------------------------------------------------------------------
-- Princípios:
--   * Todo dado de empresa carrega organization_id e é protegido por RLS.
--   * O usuário só enxerga organizações das quais é membro ativo, conforme a
--     sua função (owner, admin, member, viewer).
--   * A equipe da plataforma (profiles.platform_role) tem leitura global para
--     suporte; escritas administrativas sensíveis passam pelo servidor com a
--     service role (que ignora RLS) e ficam registradas em audit_logs.
--   * Execuções, consumo e auditoria são gravados apenas pelo backend.
--   * Credenciais de integrações ficam no Supabase Vault; a tabela guarda só a
--     referência, e essa coluna não é legível pelos usuários.
-- =============================================================================

-- ---------------------------------------------------------------- Tipos
create type public.platform_role as enum ('none', 'platform_admin', 'platform_support');
create type public.organization_status as enum ('trial', 'active', 'suspended');
create type public.plan_tier as enum ('starter', 'growth', 'scale', 'enterprise');
create type public.member_status as enum ('invited', 'active', 'disabled');
create type public.autonomy_level as enum ('consultive', 'assisted', 'authorized_autonomous');
create type public.automation_status as enum ('draft', 'active', 'paused', 'error');
create type public.execution_status as enum ('running', 'success', 'failed', 'awaiting_approval', 'cancelled');
create type public.approval_status as enum ('pending', 'approved', 'rejected', 'expired');
create type public.risk_level as enum ('low', 'medium', 'high');
create type public.integration_status as enum ('not_connected', 'connected', 'error', 'revoked');
create type public.log_level as enum ('info', 'warning', 'error');

-- ---------------------------------------------------------------- Utilitário updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  platform_role public.platform_role not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.profiles.platform_role is
  'Acesso ao painel administrativo. Alterável apenas com a service role (nunca pelo próprio usuário).';

-- ---------------------------------------------------------------- organizations
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  segment text,
  status public.organization_status not null default 'trial',
  plan public.plan_tier not null default 'starter',
  autonomy_level public.autonomy_level not null default 'assisted',
  settings jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- roles
create table public.roles (
  key text primary key,
  name text not null,
  description text,
  permissions text[] not null default '{}',
  rank smallint not null,
  created_at timestamptz not null default now()
);

-- Espelha src/lib/permissions/roles.ts
insert into public.roles (key, name, description, rank, permissions) values
  ('owner', 'Proprietário', 'Controle total da organização, inclusive cobrança.', 40,
    array['dashboard:view','assistant:use','diagnostics:create','automations:view','automations:manage','automations:execute',
          'approvals:view','approvals:decide','integrations:view','integrations:manage','reports:view','members:manage',
          'settings:manage','billing:manage']),
  ('admin', 'Administrador', 'Gerencia automações, integrações, membros e aprovações.', 30,
    array['dashboard:view','assistant:use','diagnostics:create','automations:view','automations:manage','automations:execute',
          'approvals:view','approvals:decide','integrations:view','integrations:manage','reports:view','members:manage',
          'settings:manage']),
  ('member', 'Membro', 'Usa o assistente e acompanha automações.', 20,
    array['dashboard:view','assistant:use','diagnostics:create','automations:view','approvals:view','integrations:view','reports:view']),
  ('viewer', 'Leitor', 'Somente leitura.', 10,
    array['dashboard:view','automations:view','approvals:view','integrations:view','reports:view']);

-- ---------------------------------------------------------------- organization_members
create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null references public.roles (key),
  status public.member_status not null default 'active',
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index organization_members_user_idx on public.organization_members (user_id);

-- ---------------------------------------------------------------- Funções de autorização
-- SECURITY DEFINER evita recursão de RLS; search_path vazio evita sequestro de funções.

create or replace function public.is_platform_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.platform_role in ('platform_admin', 'platform_support')
  );
$$;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.platform_role = 'platform_admin'
  );
$$;

create or replace function public.org_role(org uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.role from public.organization_members m
  where m.organization_id = org and m.user_id = auth.uid() and m.status = 'active';
$$;

create or replace function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.org_role(org) is not null;
$$;

create or replace function public.has_org_role(org uuid, allowed text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.org_role(org) = any (allowed), false);
$$;

create or replace function public.has_org_permission(org uuid, permission text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    join public.roles r on r.key = m.role
    where m.organization_id = org and m.user_id = auth.uid() and m.status = 'active'
      and permission = any (r.permissions)
  );
$$;

-- ---------------------------------------------------------------- subscriptions
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations (id) on delete cascade,
  plan public.plan_tier not null default 'starter',
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'cancelled')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  limits jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- agents
create table public.agents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete cascade, -- null = agente global da plataforma
  name text not null,
  description text,
  model text not null default 'claude-opus-5-5',
  instructions text not null default '',
  autonomy_level public.autonomy_level not null default 'consultive',
  allowed_tools text[] not null default '{}',
  limits jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index agents_org_idx on public.agents (organization_id);

-- ---------------------------------------------------------------- conversations / messages
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  agent_id uuid references public.agents (id) on delete set null,
  title text not null default 'Nova conversa',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_org_user_idx on public.conversations (organization_id, user_id, updated_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system', 'tool')),
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

-- ---------------------------------------------------------------- automations / executions
create table public.automations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(name) between 3 and 120),
  description text not null default '',
  status public.automation_status not null default 'draft',
  tools text[] not null default '{}',
  requires_approval boolean not null default true,
  n8n_workflow_id text,
  trigger jsonb not null default '{}'::jsonb,
  config jsonb not null default '{}'::jsonb,
  manual_minutes_per_run numeric(8, 2), -- base da estimativa de horas economizadas
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index automations_org_idx on public.automations (organization_id);

create table public.automation_executions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  automation_id uuid not null references public.automations (id) on delete cascade,
  status public.execution_status not null default 'running',
  is_test boolean not null default false,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  duration_ms integer,
  error_message text,
  input jsonb,
  output jsonb,
  external_execution_id text,
  created_at timestamptz not null default now()
);
create index executions_org_started_idx on public.automation_executions (organization_id, started_at desc);
create index executions_automation_idx on public.automation_executions (automation_id, started_at desc);

-- ---------------------------------------------------------------- approvals
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  automation_id uuid references public.automations (id) on delete set null,
  execution_id uuid references public.automation_executions (id) on delete set null,
  title text not null,
  description text not null default '',
  risk public.risk_level not null default 'medium',
  payload jsonb not null default '{}'::jsonb,
  status public.approval_status not null default 'pending',
  requested_by_agent_id uuid references public.agents (id) on delete set null,
  requested_by_user_id uuid references auth.users (id) on delete set null,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_reason text,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index approvals_org_status_idx on public.approvals (organization_id, status, created_at desc);

-- ---------------------------------------------------------------- integrations
create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  provider text not null,
  display_name text not null,
  status public.integration_status not null default 'not_connected',
  credentials_secret_id uuid, -- referência ao vault.secrets; nunca o segredo em si
  config jsonb not null default '{}'::jsonb, -- somente configurações não secretas
  last_checked_at timestamptz,
  last_error text,
  connected_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider, display_name)
);

-- ---------------------------------------------------------------- reports
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  type text not null,
  period_start date not null,
  period_end date not null,
  data jsonb not null default '{}'::jsonb,
  generated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (period_end >= period_start)
);
create index reports_org_idx on public.reports (organization_id, created_at desc);

-- ---------------------------------------------------------------- usage_records
create table public.usage_records (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  kind text not null check (kind in ('ai_input_tokens', 'ai_output_tokens', 'automation_execution', 'storage_mb')),
  quantity bigint not null check (quantity >= 0),
  model text,
  cost_estimate numeric(12, 6),
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);
create index usage_org_time_idx on public.usage_records (organization_id, occurred_at desc);

-- ---------------------------------------------------------------- audit_logs
create table public.audit_logs (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations (id) on delete set null,
  actor_user_id uuid references auth.users (id) on delete set null,
  actor_type text not null default 'user' check (actor_type in ('user', 'agent', 'system')),
  action text not null,
  target_type text,
  target_id text,
  level public.log_level not null default 'info',
  metadata jsonb not null default '{}'::jsonb,
  ip inet,
  created_at timestamptz not null default now()
);
create index audit_org_time_idx on public.audit_logs (organization_id, created_at desc);

-- Logs são imutáveis: nem a aplicação nem a service role alteram ou apagam.
create or replace function public.prevent_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs é somente inserção';
end;
$$;

create trigger audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.prevent_audit_mutation();

-- ---------------------------------------------------------------- Gatilhos updated_at
do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','organization_members','subscriptions','agents','conversations','automations','integrations']
  loop
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- Proteção do último proprietário
create or replace function public.protect_last_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner' and old.status = 'active'
     and (tg_op = 'DELETE' or new.role <> 'owner' or new.status <> 'active')
     and not exists (
       select 1 from public.organization_members m
       where m.organization_id = old.organization_id and m.id <> old.id and m.role = 'owner' and m.status = 'active'
     ) then
    raise exception 'A organização precisa de ao menos um proprietário ativo';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger organization_members_last_owner
  before update or delete on public.organization_members
  for each row execute function public.protect_last_owner();

-- ---------------------------------------------------------------- Novo usuário → perfil + organização
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  company text := nullif(trim(new.raw_user_meta_data ->> 'company_name'), '');
  org_id uuid;
  base_slug text;
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''));

  if company is not null then
    base_slug := trim(both '-' from regexp_replace(lower(company), '[^a-z0-9]+', '-', 'g'));
    if char_length(base_slug) < 3 then base_slug := 'empresa'; end if;

    insert into public.organizations (name, slug, created_by)
    values (left(company, 120), left(base_slug, 70) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6), new.id)
    returning id into org_id;

    insert into public.organization_members (organization_id, user_id, role) values (org_id, new.id, 'owner');
    insert into public.subscriptions (organization_id) values (org_id);
    insert into public.audit_logs (organization_id, actor_user_id, action, target_type, target_id)
    values (org_id, new.id, 'organization.created', 'organization', org_id::text);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.roles enable row level security;
alter table public.organization_members enable row level security;
alter table public.subscriptions enable row level security;
alter table public.agents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.automations enable row level security;
alter table public.automation_executions enable row level security;
alter table public.approvals enable row level security;
alter table public.integrations enable row level security;
alter table public.reports enable row level security;
alter table public.usage_records enable row level security;
alter table public.audit_logs enable row level security;

-- Anônimos não acessam nada.
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------- profiles
create policy "profiles: próprio, colegas e equipe leem"
  on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.is_platform_staff()
    or exists (
      select 1 from public.organization_members mine
      join public.organization_members theirs on theirs.organization_id = mine.organization_id
      where mine.user_id = auth.uid() and mine.status = 'active' and theirs.user_id = profiles.id
    )
  );

create policy "profiles: atualizar o próprio"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Colunas editáveis pelo usuário: platform_role fica de fora.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- ---------------------------------------------------------------- organizations
create policy "organizations: membros e equipe da plataforma leem"
  on public.organizations for select to authenticated
  using (public.is_org_member(id) or public.is_platform_staff());

create policy "organizations: owner/admin atualizam"
  on public.organizations for update to authenticated
  using (public.has_org_role(id, array['owner', 'admin']))
  with check (public.has_org_role(id, array['owner', 'admin']));

-- status e plano são alterados somente pelo backend administrativo (service role).
revoke update on public.organizations from authenticated;
grant update (name, segment, settings, autonomy_level) on public.organizations to authenticated;

-- ---------------------------------------------------------------- roles
create policy "roles: leitura para autenticados"
  on public.roles for select to authenticated using (true);

-- ---------------------------------------------------------------- organization_members
create policy "members: membros da organização e equipe leem"
  on public.organization_members for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_staff());

create policy "members: owner/admin convidam"
  on public.organization_members for insert to authenticated
  with check (
    public.has_org_permission(organization_id, 'members:manage')
    and (role <> 'owner' or public.has_org_role(organization_id, array['owner']))
  );

create policy "members: owner/admin alteram"
  on public.organization_members for update to authenticated
  using (public.has_org_permission(organization_id, 'members:manage'))
  with check (
    public.has_org_permission(organization_id, 'members:manage')
    and (role <> 'owner' or public.has_org_role(organization_id, array['owner']))
  );

create policy "members: owner/admin removem"
  on public.organization_members for delete to authenticated
  using (public.has_org_permission(organization_id, 'members:manage'));

-- ---------------------------------------------------------------- subscriptions (escrita só via service role)
create policy "subscriptions: owner e equipe leem"
  on public.subscriptions for select to authenticated
  using (public.has_org_permission(organization_id, 'billing:manage') or public.is_platform_staff());

-- ---------------------------------------------------------------- agents
create policy "agents: globais ativos, da organização ou equipe"
  on public.agents for select to authenticated
  using (
    (organization_id is null and is_active)
    or public.is_org_member(organization_id)
    or public.is_platform_staff()
  );

create policy "agents: admin da plataforma gerencia globais"
  on public.agents for all to authenticated
  using (organization_id is null and public.is_platform_admin())
  with check (organization_id is null and public.is_platform_admin());

create policy "agents: owner/admin gerenciam os da organização"
  on public.agents for all to authenticated
  using (organization_id is not null and public.has_org_permission(organization_id, 'settings:manage'))
  with check (organization_id is not null and public.has_org_permission(organization_id, 'settings:manage'));

-- ---------------------------------------------------------------- conversations
create policy "conversations: autor e owner/admin leem"
  on public.conversations for select to authenticated
  using (
    (user_id = auth.uid() and public.is_org_member(organization_id))
    or public.has_org_role(organization_id, array['owner', 'admin'])
  );

create policy "conversations: quem usa o assistente cria as próprias"
  on public.conversations for insert to authenticated
  with check (user_id = auth.uid() and public.has_org_permission(organization_id, 'assistant:use'));

create policy "conversations: autor renomeia/apaga as próprias"
  on public.conversations for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_org_member(organization_id));

create policy "conversations: autor apaga as próprias"
  on public.conversations for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------- messages
create policy "messages: visíveis a quem vê a conversa"
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.organization_id = messages.organization_id
        and ((c.user_id = auth.uid() and public.is_org_member(c.organization_id))
             or public.has_org_role(c.organization_id, array['owner', 'admin']))
    )
  );

-- Usuário só insere mensagens próprias (role = user). Respostas do agente são gravadas pelo servidor.
create policy "messages: autor envia mensagens de usuário"
  on public.messages for insert to authenticated
  with check (
    role = 'user'
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and c.organization_id = messages.organization_id
        and c.user_id = auth.uid()
        and public.has_org_permission(c.organization_id, 'assistant:use')
    )
  );

-- ---------------------------------------------------------------- automations
create policy "automations: membros e equipe leem"
  on public.automations for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_staff());

create policy "automations: owner/admin criam"
  on public.automations for insert to authenticated
  with check (public.has_org_permission(organization_id, 'automations:manage'));

create policy "automations: owner/admin alteram"
  on public.automations for update to authenticated
  using (public.has_org_permission(organization_id, 'automations:manage'))
  with check (public.has_org_permission(organization_id, 'automations:manage'));

create policy "automations: owner/admin excluem"
  on public.automations for delete to authenticated
  using (public.has_org_permission(organization_id, 'automations:manage'));

-- ---------------------------------------------------------------- automation_executions (escrita só via backend)
create policy "executions: membros e equipe leem"
  on public.automation_executions for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_staff());

-- ---------------------------------------------------------------- approvals
create policy "approvals: membros e equipe leem"
  on public.approvals for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_staff());

-- Decidir: apenas quem tem approvals:decide, apenas pendentes, registrando a si mesmo.
create policy "approvals: owner/admin decidem pendentes"
  on public.approvals for update to authenticated
  using (status = 'pending' and public.has_org_permission(organization_id, 'approvals:decide'))
  with check (
    status in ('approved', 'rejected')
    and decided_by = auth.uid()
    and public.has_org_permission(organization_id, 'approvals:decide')
  );

revoke update on public.approvals from authenticated;
grant update (status, decided_by, decided_at, decision_reason) on public.approvals to authenticated;

-- ---------------------------------------------------------------- integrations
create policy "integrations: membros e equipe leem"
  on public.integrations for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_staff());

create policy "integrations: owner/admin gerenciam"
  on public.integrations for all to authenticated
  using (public.has_org_permission(organization_id, 'integrations:manage'))
  with check (public.has_org_permission(organization_id, 'integrations:manage'));

-- A referência ao segredo não é legível nem gravável pelo cliente: só o backend acessa o Vault.
revoke select, insert, update on public.integrations from authenticated;
grant select (id, organization_id, provider, display_name, status, config, last_checked_at, last_error, connected_by, created_at, updated_at)
  on public.integrations to authenticated;
grant insert (organization_id, provider, display_name, config) on public.integrations to authenticated;
grant update (display_name, config, status) on public.integrations to authenticated;

-- ---------------------------------------------------------------- reports
create policy "reports: quem pode ver relatórios lê"
  on public.reports for select to authenticated
  using (public.has_org_permission(organization_id, 'reports:view') or public.is_platform_staff());

-- ---------------------------------------------------------------- usage_records (escrita só via backend)
create policy "usage: owner/admin e equipe leem"
  on public.usage_records for select to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']) or public.is_platform_staff());

-- ---------------------------------------------------------------- audit_logs (escrita só via backend)
create policy "audit: owner/admin da organização e equipe leem"
  on public.audit_logs for select to authenticated
  using (
    (organization_id is not null and public.has_org_role(organization_id, array['owner', 'admin']))
    or public.is_platform_staff()
  );

-- Tabelas sem policy de escrita para authenticated: só a service role grava.
revoke insert, update, delete on public.subscriptions, public.automation_executions, public.reports,
  public.usage_records, public.audit_logs, public.roles from authenticated;
revoke insert, delete on public.organizations, public.profiles from authenticated;

-- Funções auxiliares: executáveis apenas por usuários autenticados.
revoke execute on function public.is_platform_staff(), public.is_platform_admin(), public.org_role(uuid),
  public.is_org_member(uuid), public.has_org_role(uuid, text[]), public.has_org_permission(uuid, text) from public, anon;
grant execute on function public.is_platform_staff(), public.is_platform_admin(), public.org_role(uuid),
  public.is_org_member(uuid), public.has_org_role(uuid, text[]), public.has_org_permission(uuid, text) to authenticated;
