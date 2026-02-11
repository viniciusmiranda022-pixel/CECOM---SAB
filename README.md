# CECOM — Sistema de Acidentes Biológicos

Documentação oficial do sistema CECOM, com visão completa da arquitetura, módulos, operação local e referência funcional.

> Este projeto é uma aplicação web full-stack em **TypeScript** com:
> - **Frontend** React + Vite + Tailwind
> - **Backend** Cloudflare Worker (Hono)
> - **Banco** Cloudflare D1 (SQLite)

---

## Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Estrutura de Pastas](#estrutura-de-pastas)
4. [Pré-requisitos](#pré-requisitos)
5. [Como Rodar Localmente](#como-rodar-localmente)
6. [Fluxo de Uso do Sistema](#fluxo-de-uso-do-sistema)
7. [Scripts do Projeto](#scripts-do-projeto)
8. [Problemas Comuns (Troubleshooting)](#problemas-comuns-troubleshooting)
9. [Documentação Detalhada](#documentação-detalhada)

---

## Visão Geral

O sistema foi construído para gerenciar atendimentos relacionados a acidentes biológicos, com foco em:

- Cadastro e atualização de pacientes;
- Registro de fichas clínicas de acompanhamento;
- Cálculo de indicadores operacionais no dashboard;
- Relatórios com filtros por período/status/resultado de exames;
- Acompanhamento de pacientes pendentes por janela (30, 90, 180 dias);
- Notificações básicas não lidas.

### Principais telas

- **Dashboard**: indicadores e pendências de contato;
- **Pacientes**: lista, cadastro, edição e detalhe;
- **Fichas**: criação, edição e visualização;
- **Relatórios**: filtros avançados e listagem de resultados.

---

## Arquitetura

Resumo rápido:

```text
[ React SPA ]  -->  [ API Hono no Worker ]  -->  [ Cloudflare D1 (SQLite) ]
      |                       |
      |                       +--> regras de negócio (status, indicadores, filtros)
      |
      +--> rotas /dashboard, /patients, /fichas, /relatorios
```

No ambiente local, o Vite + plugin Cloudflare executa o worker e o frontend juntos, com chamadas relativas para `/api/*`.

Para detalhes completos de arquitetura e decisões técnicas, veja:

- [docs/ARQUITETURA.md](docs/ARQUITETURA.md)

---

## Estrutura de Pastas

```text
src/
  react-app/
    components/      # Layout e componentes reutilizáveis
    pages/           # Páginas de negócio
    main.tsx         # bootstrap da aplicação React
    App.tsx          # definição de rotas
  worker/
    index.ts         # API (Hono) + regras de negócio + SQL D1
  shared/
    types.ts         # schemas Zod e tipos compartilhados

db/
  migrations/
    1.sql            # schema base
    2.sql            # alterações em fichas
    3.sql            # alterações em patients
    down.sql         # rollback parcial
```

---

## Pré-requisitos

- **Node.js** 18+ (recomendado 20+)
- **npm** 9+
- Dependências do projeto instaladas via `npm install`

> Em alguns ambientes pode ocorrer conflito de peer-dependencies. Se necessário, use:
>
> `npm install --legacy-peer-deps`

---

## Como Rodar Localmente

### 1) Instalar dependências

```bash
npm install --legacy-peer-deps
```

### 2) Gerar tipos do Worker (obrigatório para build/check)

```bash
npm run cf-typegen
```

Isso gera o arquivo `worker-configuration.d.ts` esperado pelo `tsconfig.worker.json`.

### 3) Criar o banco local D1 e aplicar migrações

Use o nome do DB definido em `wrangler.json`:

```bash
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/1.sql
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/2.sql
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/3.sql
```

### 4) Subir a aplicação

```bash
npm run dev -- --host --port 5173
```

Acesse: `http://localhost:5173`

---

## Fluxo de Uso do Sistema

1. Acessar a tela de **Pacientes**;
2. Cadastrar paciente com dados civis, contato e vínculo de trabalho;
3. Abrir paciente e criar **nova ficha**;
4. Preencher notificação/acidente/caso-fonte/exames;
5. Acompanhar evolução nas janelas de coleta (30/90/180);
6. Monitorar pendências no **Dashboard**;
7. Gerar filtros na tela de **Relatórios** para análises e auditoria.

Guia funcional detalhado:

- [docs/USO_DO_SISTEMA.md](docs/USO_DO_SISTEMA.md)

---

## Scripts do Projeto

- `npm run dev` — ambiente de desenvolvimento
- `npm run build` — compilação TypeScript + build Vite
- `npm run lint` — lint de código
- `npm run check` — validação completa com dry-run de deploy
- `npm run cf-typegen` — gera tipos do Worker para TypeScript

---

## Problemas Comuns (Troubleshooting)

### Erro: `Cannot find type definition file './worker-configuration.d.ts'`

**Causa:** tipos do Worker não foram gerados.

**Correção:**

```bash
npm run cf-typegen
```

---

### Erro D1: `no such table: notifications` / `no such table: fichas`

**Causa:** banco local D1 vazio, sem migrações.

**Correção:** aplicar os 3 arquivos de migração (`1.sql`, `2.sql`, `3.sql`) via `wrangler d1 execute --local`.

---

### 404 ao acessar porta de preview

Esse projeto não possui script `preview` no `package.json`.

Use:

```bash
npm run dev
```

Ou, se quiser testar build estático com Vite:

```bash
npx vite preview --host --port 4173
```

---

### `npm run tauri build` não funciona

Este repositório não contém configuração Tauri (`src-tauri` e script `tauri`).

Hoje ele gera aplicação web; para gerar `.exe` é necessário integrar framework desktop (ex.: Tauri/Electron).

---

## Documentação Detalhada

- [ARQUITETURA.md](docs/ARQUITETURA.md)
- [API.md](docs/API.md)
- [BANCO_DE_DADOS.md](docs/BANCO_DE_DADOS.md)
- [USO_DO_SISTEMA.md](docs/USO_DO_SISTEMA.md)
