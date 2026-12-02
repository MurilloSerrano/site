-- Testes de isolamento multi-tenant e permissões.
-- Execute após 00_supabase_shim.sql e a migração. Qualquer falha aborta com erro.
\set ON_ERROR_STOP on

-- Usuários: Ana (dona da Alpha), Bruno (dono da Beta), Carla (membro da Alpha), Ops (admin da plataforma)
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@alpha.test',   '{"full_name":"Ana","company_name":"Alpha Clínica"}'),
  ('00000000-0000-0000-0000-00000000000b', 'bruno@beta.test',  '{"full_name":"Bruno","company_name":"Beta Agência"}'),
  ('00000000-0000-0000-0000-00000000000c', 'carla@alpha.test', '{"full_name":"Carla"}'),
  ('00000000-0000-0000-0000-00000000000d', 'ops@platform.test','{"full_name":"Ops"}');

update public.profiles set platform_role = 'platform_admin' where id = '00000000-0000-0000-0000-00000000000d';

insert into public.organization_members (organization_id, user_id, role)
select id, '00000000-0000-0000-0000-00000000000c', 'member' from public.organizations where name = 'Alpha Clínica';

insert into public.automations (organization_id, name)
select id, 'Automação ' || name from public.organizations;

insert into public.approvals (organization_id, title)
select id, 'Aprovação ' || name from public.organizations;

-- Helper de asserção
create or replace function pg_temp.assert(cond boolean, msg text) returns void language plpgsql as $$
begin
  if not coalesce(cond, false) then raise exception 'FALHOU: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;

-- ---------------------------------------------------------------- Ana (owner Alpha)
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

select pg_temp.assert((select count(*) from public.organizations) = 1, 'Ana vê apenas a própria organização');
select pg_temp.assert((select name from public.organizations) = 'Alpha Clínica', 'organização visível é a Alpha');
select pg_temp.assert((select count(*) from public.automations) = 1, 'Ana vê apenas automações da Alpha');
select pg_temp.assert((select count(*) from public.audit_logs) = 1, 'Ana (owner) lê o log da Alpha');
select pg_temp.assert((select count(*) from public.subscriptions) = 1, 'Ana (owner) vê a assinatura da Alpha');

-- Não consegue gravar na Beta
-- A Beta é invisível para Ana; tentamos com o id obtido como superusuário.
reset role;
select id as beta_id from public.organizations where name = 'Beta Agência' \gset
set role authenticated;
select set_config('test.beta_id', :'beta_id', false);
do $$ begin
  begin
    insert into public.automations (organization_id, name)
    values (current_setting('test.beta_id')::uuid, 'invasão');
    raise exception 'FALHOU: Ana inseriu automação em organização alheia';
  exception when insufficient_privilege then
    raise notice 'ok: Ana não insere automação na Beta';
  end;
end $$;

-- Pode criar automação na própria
insert into public.automations (organization_id, name)
select id, 'Lembretes de consulta' from public.organizations;
select pg_temp.assert((select count(*) from public.automations) = 2, 'Ana cria automação na Alpha');

-- Não pode se promover a admin da plataforma
do $$ begin
  begin
    update public.profiles set platform_role = 'platform_admin' where id = auth.uid();
    raise exception 'FALHOU: usuário alterou o próprio platform_role';
  exception when insufficient_privilege then raise notice 'ok: platform_role não é editável pelo usuário';
  end;
end $$;

-- Não pode mudar plano/status da organização
do $$ begin
  begin
    update public.organizations set plan = 'enterprise';
    raise exception 'FALHOU: owner alterou o plano';
  exception when insufficient_privilege then raise notice 'ok: plano só muda via backend';
  end;
end $$;

-- Pode decidir aprovação pendente registrando a si mesma
update public.approvals set status = 'approved', decided_by = auth.uid(), decided_at = now();
select pg_temp.assert((select status from public.approvals) = 'approved', 'Ana aprova pendência da Alpha');

-- Não pode gravar logs de auditoria nem execuções
do $$ begin
  begin
    insert into public.audit_logs (action) values ('forjado');
    raise exception 'FALHOU: cliente gravou audit_log';
  exception when insufficient_privilege then raise notice 'ok: audit_logs só via backend';
  end;
end $$;

-- Integrações: não enxerga a coluna do segredo
insert into public.integrations (organization_id, provider, display_name)
select id, 'gmail', 'Gmail principal' from public.organizations;
do $$ begin
  begin
    perform credentials_secret_id from public.integrations;
    raise exception 'FALHOU: credentials_secret_id legível pelo cliente';
  exception when insufficient_privilege then raise notice 'ok: referência de credencial não é legível';
  end;
end $$;

-- Não pode remover o último proprietário
do $$ begin
  begin
    delete from public.organization_members where user_id = auth.uid();
    raise exception 'FALHOU: último owner removido';
  exception when raise_exception then
    if sqlerrm like 'FALHOU%' then raise; end if;
    raise notice 'ok: último proprietário protegido';
  end;
end $$;

-- ---------------------------------------------------------------- Carla (member Alpha)
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
select pg_temp.assert((select count(*) from public.automations) = 2, 'Carla (member) lê automações da Alpha');
select pg_temp.assert((select count(*) from public.audit_logs) = 0, 'Carla (member) não lê auditoria');
select pg_temp.assert((select count(*) from public.subscriptions) = 0, 'Carla (member) não vê assinatura');
do $$ begin
  insert into public.automations (organization_id, name) select id, 'tentativa member' from public.organizations;
  raise exception 'FALHOU: member criou automação';
exception when insufficient_privilege then raise notice 'ok: member não cria automação';
end $$;

-- Conversa própria + mensagem; não pode forjar resposta do agente
insert into public.conversations (organization_id, user_id, title)
select id, auth.uid(), 'Minha conversa' from public.organizations;
insert into public.messages (organization_id, conversation_id, role, content)
select organization_id, id, 'user', 'Olá' from public.conversations;
do $$ begin
  insert into public.messages (organization_id, conversation_id, role, content)
  select organization_id, id, 'assistant', 'forjada' from public.conversations;
  raise exception 'FALHOU: cliente gravou mensagem de assistente';
exception when insufficient_privilege then raise notice 'ok: mensagens do agente só via backend';
end $$;

-- ---------------------------------------------------------------- Ana não lê a conversa da Carla? (owner lê — esperado)
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select pg_temp.assert((select count(*) from public.conversations) = 1, 'owner pode auditar conversas da própria organização');

-- ---------------------------------------------------------------- Bruno (owner Beta)
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select pg_temp.assert((select count(*) from public.organizations) = 1, 'Bruno vê apenas a Beta');
select pg_temp.assert((select count(*) from public.conversations) = 0, 'Bruno não vê conversas da Alpha');
select pg_temp.assert((select count(*) from public.messages) = 0, 'Bruno não vê mensagens da Alpha');
select pg_temp.assert((select count(*) from public.integrations) = 0, 'Bruno não vê integrações da Alpha');
select pg_temp.assert((select count(*) from public.profiles) = 1, 'Bruno vê apenas o próprio perfil');
do $$ declare n int; begin
  update public.automations set name = 'alterada por Bruno' where name = 'Lembretes de consulta';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: Bruno alterou automação da Alpha'; end if;
  raise notice 'ok: Bruno não altera automação da Alpha';
end $$;

-- ---------------------------------------------------------------- Ops (admin da plataforma)
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', false);
select pg_temp.assert((select count(*) from public.organizations) = 2, 'admin da plataforma lê todas as organizações');
select pg_temp.assert((select count(*) from public.audit_logs) >= 2, 'admin da plataforma lê auditoria global');

-- ---------------------------------------------------------------- Anônimo
reset role;
set role anon;
do $$ begin
  perform count(*) from public.organizations;
  raise exception 'FALHOU: anônimo leu organizations';
exception when insufficient_privilege then raise notice 'ok: anônimo sem acesso';
end $$;

-- ---------------------------------------------------------------- Auditoria imutável (mesmo para superusuário)
reset role;
do $$ begin
  update public.audit_logs set action = 'x';
  raise exception 'FALHOU: audit_log alterado';
exception when raise_exception then
  if sqlerrm like 'FALHOU%' then raise; end if;
  raise notice 'ok: audit_logs imutável';
end $$;

\echo 'TODOS OS TESTES DE RLS PASSARAM'
