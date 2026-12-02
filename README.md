# AutoPilot AI

**Automatize. Otimize. Evolua.**

Plataforma SaaS multi-tenant de diagnóstico e automação de processos empresariais com IA, para clínicas, agências, e-commerces, restaurantes, prestadores de serviço e PMEs.

O produto tem dois ambientes:

| Ambiente | Rota | Quem acessa |
|---|---|---|
| Painel da empresa | `/app` | Membros de uma organização cliente, conforme a função |
| Administração | `/admin` | Equipe da plataforma (`profiles.platform_role`) |

## Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS 4, componentes no padrão shadcn/ui (Radix), Lucide, Recharts
- **Backend:** Server Components, Server Actions e Route Handlers; validação com Zod
- **Banco e auth:** Supabase (PostgreSQL, Auth, Row Level Security, Vault)
- **IA:** Claude API pelo SDK oficial `@anthropic-ai/sdk` (somente no servidor)
- **Automação:** n8n (API REST + webhooks assinados com HMAC)
- **Hospedagem:** Vercel + Supabase + n8n próprio ou gerenciado

## Começando

```bash
npm install
cp .env.example .env.local   # preencha quando tiver as credenciais
npm run dev                  # http://localhost:3000
```

Sem credenciais, a aplicação roda em **modo demonstração**: os painéis ficam navegáveis com dados fictícios, e toda tela que os usa exibe o selo **"Dados demonstrativos"**. Funções que dependem de serviços externos aparecem desabilitadas, com a explicação do que falta; nenhuma execução, conexão ou resposta de IA é simulada.

| Variável | Efeito |
|---|---|
| `AUTOPILOT_DEMO_MODE=true` | Força o modo demonstração (útil para uma demo publicada) |
| `AUTOPILOT_DEMO_MODE=false` | Desliga o modo demonstração; sem Supabase as rotas protegidas redirecionam para o login |
| vazio | Demonstração só em desenvolvimento e só sem Supabase configurado |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run typecheck` | TypeScript sem emitir arquivos |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (Vitest) |
| `npm run test:rls` | Sobe um PostgreSQL 16 temporário, aplica as migrações e testa o isolamento multi-tenant e as permissões (29 verificações) |
| `npm run check` | typecheck + lint + testes |
| `npm run db:types` | Gera os tipos TypeScript a partir do banco Supabase vinculado |

## Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (região São Paulo recomendada para LGPD).
2. Em **Project Settings → API**, copie a URL, a `anon key` e a `service_role key` para o `.env.local`.
3. Aplique as migrações:
   ```bash
   npx supabase init            # apenas na primeira vez; mantém a pasta supabase/migrations
   npx supabase link --project-ref <seu-project-ref>
   npx supabase db push
   ```
4. Crie sua conta em `/register`. O gatilho `handle_new_user` cria o perfil, a organização, o vínculo como proprietário e a assinatura em teste.
5. Para liberar o painel administrativo para você, rode no SQL Editor (com privilégios de serviço):
   ```sql
   update public.profiles set platform_role = 'platform_admin' where id = '<seu-user-id>';
   ```
   A aplicação nunca permite que um usuário altere o próprio `platform_role`.
6. Defina `AUTOPILOT_DEMO_MODE=false` em produção.

## Configurar a Claude API

1. Gere uma chave em [console.anthropic.com](https://console.anthropic.com).
2. Defina `ANTHROPIC_API_KEY` (e, opcionalmente, `ANTHROPIC_MODEL`; o padrão é `claude-opus-5-5`).
3. A chave é lida apenas no servidor (`src/lib/env.server.ts` importa `server-only`).

## Configurar o n8n

1. Na sua instância, crie uma API key em **Settings → n8n API**.
2. Defina `N8N_BASE_URL`, `N8N_API_KEY` e `N8N_WEBHOOK_SECRET` (`openssl rand -hex 32`).
3. Os webhooks de retorno devem enviar o cabeçalho `x-autopilot-signature` com o HMAC-SHA256 do corpo, verificado por `verifyWebhookSignature`.

## Arquitetura

```
src/
  app/
    (auth)/login, (auth)/register, (auth)/actions.ts   autenticação (Server Actions)
    admin/…                                             painel do proprietário da plataforma
    app/…                                               painel da empresa cliente
    api/health                                          estado dos provedores (sem expor valores)
  components/
    ui/            componentes base (padrão shadcn/ui)
    layout/        shell, sidebar, navegação móvel, menu do usuário
    dashboard/     cabeçalho de página, KPIs, estados vazios, selos de demonstração
    charts/        gráficos Recharts com paleta validada para daltonismo
    assistant/, automations/, integrations/, auth/, feedback/
  config/          navegação, planos, metadados do produto
  lib/
    env.ts / env.server.ts   variáveis públicas × exclusivas do servidor
    supabase/                clientes browser, server e middleware
    auth/session.ts          sessão no servidor, requireSession, requirePlatformAdmin
    permissions/roles.ts     matriz de permissões (espelhada na tabela roles)
    anthropic/               provedor Claude + prompt de sistema com regras do agente
    n8n/                     cliente REST e verificação de webhooks
    validations/             esquemas Zod
    security/rate-limit.ts   limitador de tentativas
  services/
    queries.ts               camada de leitura usada pelas páginas (demo → banco)
    ai/types.ts              contrato de provedor de IA (trocável)
    demo/data.ts             TODOS os dados demonstrativos, isolados aqui
  types/domain.ts
supabase/
  migrations/                esquema, funções de autorização e RLS
  tests/                     testes de RLS em PostgreSQL local
tests/                       testes unitários
```

### Segurança e multi-tenancy

- Todas as tabelas de dados de empresa têm `organization_id` e RLS ativo. A função do usuário vem de `organization_members` e as permissões da tabela `roles`, as mesmas de `src/lib/permissions/roles.ts` (um teste garante que não divergem).
- O painel `/admin` é verificado no servidor (`requirePlatformAdmin`) e no banco (`is_platform_staff()`); o middleware só cuida da sessão.
- Execuções, consumo, relatórios, assinaturas e auditoria são gravados apenas pelo backend (service role). O cliente não consegue forjar respostas do agente nem registros de auditoria.
- `audit_logs` é somente inserção, garantido por gatilho.
- Credenciais de integrações ficam no Supabase Vault; a coluna de referência não é legível pelo cliente. Consultas à tabela `integrations` devem listar as colunas explicitamente.
- Aprovações só podem ser decididas por quem tem `approvals:decide`, apenas quando pendentes, registrando quem decidiu.
- O último proprietário de uma organização não pode ser removido.
- LGPD: aceite explícito no cadastro, alertas de dados pessoais em integrações e aprovações, orientação para não inserir dados de pacientes no diagnóstico, e espaço para exportação e exclusão de dados.

## Estado desta entrega (1ª)

| Área | Situação |
|---|---|
| Estrutura, identidade visual, layout responsivo | Pronto |
| Painel administrativo: visão geral, empresas, usuários, agentes, automações, integrações, assinaturas, consumo, logs, configurações | Navegável com dados demonstrativos; status de provedores é real |
| Painel do cliente: visão geral, assistente, diagnóstico, automações, aprovações, integrações, relatórios, histórico, configurações | Navegável com dados demonstrativos; validação do diagnóstico funciona |
| Migrações Supabase com RLS | Pronto e testado localmente (`npm run test:rls`) |
| Login e cadastro | Implementados; dependem das credenciais do Supabase |
| Chat com Claude, diagnóstico por IA | Camada pronta no servidor; envio habilitado na etapa de integração |
| n8n | Cliente e verificação de webhook prontos; uso real na etapa de integração |
| Cobrança | Não integrada; a receita não é exibida nem estimada |

### Próximas etapas sugeridas

1. Conectar o Supabase e trocar `services/queries.ts` de dados demonstrativos para consultas reais.
2. Route Handler do assistente com streaming, registro de mensagens, consumo e auditoria.
3. Diagnóstico com saída estruturada (`diagnosticResultSchema`).
4. CRUD de automações e decisões de aprovação via Server Actions.
5. Integração n8n (criação de workflows, execuções, webhooks).
6. Rate limit distribuído (ex.: Upstash) e provedor de pagamentos.
