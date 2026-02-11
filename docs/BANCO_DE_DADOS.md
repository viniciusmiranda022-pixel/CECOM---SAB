# Banco de Dados (D1 / SQLite)

Este documento descreve como o banco está estruturado e como preparar o ambiente local.

## 1. Tecnologia

- **Engine:** SQLite
- **Plataforma:** Cloudflare D1
- **Binding no Worker:** `DB`
- **Configuração:** `wrangler.json`

## 2. Migrações disponíveis

Local: `db/migrations`

- `1.sql` — schema inicial completo
- `2.sql` — novos campos na tabela `fichas`
- `3.sql` — coluna `profissao` em `patients`
- `down.sql` — rollback parcial para `profissao`

## 3. Tabelas principais

## 3.1 `patients`

Armazena cadastro base do profissional/paciente:

- identificação: `id`, `patient_id`
- dados civis: nome, nascimento, sexo, gênero, raça, escolaridade
- contato/endereço: CEP, logradouro, telefone, DDD
- ocupação/vínculo: `ocupacao`, `profissao`, `contrato_trabalho`
- auditoria: `user_id`, `created_at`, `updated_at`

Índices:

- `idx_patients_patient_id`
- `idx_patients_user_id`
- `idx_patients_nome_civil`

## 3.2 `fichas`

Tabela clínica principal, com grande volume de atributos:

- cabeçalho: `ficha_id`, `patient_id`, `data_hora_notificacao`, `status`
- acidente: local, tipo, agente, EPI, descrição
- caso-fonte: conhecimento, sorologias, janela imunológica
- conduta terapêutica: TARV, vacinas, esquemas
- exames seriados: baseline, 30/90/180 dias
- evolução clínica e complementares
- auditoria: `user_id`, timestamps

Índices:

- `idx_fichas_ficha_id`
- `idx_fichas_patient_id`
- `idx_fichas_status`
- `idx_fichas_user_id`
- `idx_fichas_data_hora_notificacao`
- `idx_fichas_is_acidente_externo`

## 3.3 `notifications`

Notificações simples para UI:

- relação com paciente/ficha
- mensagem
- flag de leitura `is_lida`
- timestamps

## 3.4 `smtp_config`

Configuração SMTP persistida para envio de e-mails.

## 4. Preparação local do banco

Execute na raiz do projeto:

```bash
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/1.sql
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/2.sql
npx wrangler d1 execute 019aa1bc-ea5e-7282-8c6e-817c3f7e7440 --local --file db/migrations/3.sql
```

## 5. Sintomas de schema ausente

Se o banco local não tiver migração aplicada, você verá erros como:

- `D1_ERROR: no such table: notifications`
- `D1_ERROR: no such table: fichas`

Correção: reaplicar migrações na ordem acima.

## 6. Boas práticas operacionais

- Sempre versionar mudanças de schema com nova migração (evitar alterar migração antiga em produção);
- Nunca assumir que banco local está pronto ao clonar o projeto;
- Incluir migração no checklist de onboarding para novos ambientes.
