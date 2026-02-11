# Arquitetura do Sistema

Este documento explica a arquitetura técnica da aplicação CECOM de ponta a ponta.

## 1. Objetivo arquitetural

A solução foi organizada para entregar:

- Interface web responsiva para operação diária;
- API simples e direta para CRUD clínico e consultas analíticas;
- Banco relacional local/cloud baseado em SQLite (Cloudflare D1);
- Validação de payloads em runtime para reduzir inconsistência de dados.

## 2. Componentes principais

## 2.1 Frontend (React + Vite)

**Localização:** `src/react-app`

Responsabilidades:

- Roteamento da SPA (`App.tsx`);
- Layout global e menu (`components/Layout.tsx`);
- Telas de negócio (dashboard, pacientes, fichas, relatórios);
- Consumo de API via `fetch` com endpoints relativos `/api/*`.

Padrões relevantes:

- Lazy loading de páginas para reduzir payload inicial;
- Estados de carregamento/erro no cliente;
- Uso de Tailwind para padronização visual;
- Ícones com `lucide-react`.

## 2.2 Backend (Cloudflare Worker + Hono)

**Localização:** `src/worker/index.ts`

Responsabilidades:

- Expor API REST para operações de pacientes/fichas/relatórios;
- Aplicar regras de negócio de acompanhamento;
- Executar SQL no banco D1;
- Agregar indicadores para dashboard.

Características:

- CORS habilitado em `app.use("/*", cors())`;
- SQL explícito por rota (sem ORM);
- Validação com schemas Zod compartilhados (`src/shared/types.ts`);
- Controle de status automático de ficha em regras específicas.

## 2.3 Tipos e validações compartilhadas (Zod)

**Localização:** `src/shared/types.ts`

Responsabilidades:

- Definir contrato dos objetos (`Patient`, `Ficha`, etc.);
- Validar payload de criação/edição;
- Servir de fonte única para front + worker.

Benefício:

- Menor divergência de formato entre quem envia e quem recebe dados.

## 2.4 Banco de dados (Cloudflare D1 / SQLite)

**Localização das migrações:** `db/migrations/*.sql`

- `1.sql`: esquema base (patients, fichas, smtp_config, notifications);
- `2.sql`: extensão da tabela `fichas` com campos de caso-fonte e vacinas;
- `3.sql`: coluna `profissao` em `patients`.

## 3. Fluxo de dados

```text
Usuário (Browser)
   -> React Pages
   -> fetch('/api/...')
   -> Worker Hono
   -> D1 (SQL)
   -> JSON response
   -> Renderização na UI
```

## 4. Rotas da aplicação web (frontend)

Definidas em `src/react-app/App.tsx`:

- `/dashboard`
- `/patients`
- `/patients/novo`
- `/patients/:id`
- `/patients/:id/editar`
- `/fichas/nova`
- `/fichas/:id`
- `/fichas/:id/editar`
- `/relatorios`

## 5. Arquitetura de regras de negócio

### 5.1 Geração de identificadores

- `generateNextPatientId`: busca último `patient_id` e incrementa com `padStart(4, '0')`;
- `generateFichaId`: concatena `ddMMyyyyHHmm` da criação.

### 5.2 Regra de alta automática

Função `shouldGetAlta(data)` retorna verdadeiro quando:

- `hiv_0`, `hbsag_0`, `hepc_0` do profissional são "Não Reagente";
- e `caso_fonte_hiv`, `caso_fonte_hbsag`, `caso_fonte_hepc` também "Não Reagente".

Se verdadeiro:

- na criação da ficha, status vira `Alta do Acompanhamento`;
- na edição da ficha, status também vira alta, exceto quando status enviado for `Abandono`.

### 5.3 Indicadores de dashboard

Endpoint `/api/dashboard` calcula:

- atendimentos do dia (internos);
- pendentes de coleta por janelas e resultados de caso-fonte;
- total histórico de HIV/HepB/HepC reagentes.

## 6. Decisões técnicas relevantes

1. **SQL explícito em vez de ORM**: favorece controle fino em consultas clínicas e relatórios.
2. **Schemas Zod compartilhados**: evita drift de contrato entre front e API.
3. **Worker + D1**: simplifica deploy edge/cloud e ambiente local compatível com SQLite.
4. **SPA com rotas internas**: UX contínua e navegação rápida.

## 7. Limitações atuais

- Não há módulo de autenticação/autorizações granular no código atual (`user_id` está fixo como `"system"` em inserts);
- Não há script `preview` no `package.json`;
- Build tipado exige geração prévia de `worker-configuration.d.ts` via `npm run cf-typegen`;
- Ambiente local depende da criação de schema no D1 local via migrações.

## 8. Evolução sugerida (sem alterar arquitetura base)

- Criar script único de bootstrap local (tipagem + migração + dev);
- Criar camada de acesso a dados para reduzir repetição SQL;
- Padronizar tratamento de erro de validação (respostas de erro homogêneas);
- Introduzir testes de contrato de API para endpoints críticos.
