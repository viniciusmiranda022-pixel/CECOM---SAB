# Referência da API

Base URL em desenvolvimento: `http://localhost:5173`

As rotas da API estão no Worker em `src/worker/index.ts`.

## Convenções gerais

- Formato padrão de resposta: JSON;
- Em caso de entidade não encontrada: status `404` + `{ "error": "..." }`;
- Em caso de validação inválida (Zod): erro lançado pelo parser;
- CORS habilitado para todas as rotas (`/*`).

---

## 1) Pacientes

### GET `/api/patients`
Lista pacientes, com filtro opcional por nome.

**Query params**
- `search` (opcional): busca textual por `nome_civil` com normalização de acentos.

**Ordenação**
- `created_at DESC`

---

### GET `/api/patients/:id`
Busca um paciente por ID interno.

**Retornos**
- `200`: objeto paciente
- `404`: `{ "error": "Patient not found" }`

---

### POST `/api/patients`
Cria paciente.

**Validação**
- `CreatePatientInputSchema` (Zod)

**Regras**
- `patient_id` é gerado automaticamente (`0001`, `0002`, ...);
- DDD pode ser inferido do telefone celular/residencial;
- telefones são normalizados removendo DDD no início;
- `user_id` fixado em `"system"`.

**Retorno**
- `201`: paciente criado

---

### PUT `/api/patients/:id`
Atualiza campos de paciente.

**Comportamento**
- Atualização parcial (somente campos presentes no body);
- Ignora campos imutáveis/sensíveis (`id`, `patient_id`, `user_id`, timestamps);
- Atualiza `updated_at = CURRENT_TIMESTAMP`.

---

## 2) Fichas

### GET `/api/patients/:patientId/fichas`
Lista fichas de um paciente.

**Ordenação**
- `created_at DESC`

---

### GET `/api/fichas/:id`
Busca ficha por ID interno.

**Retornos**
- `200`: ficha
- `404`: `{ "error": "Ficha not found" }`

---

### POST `/api/patients/:patientId/fichas`
Cria nova ficha para paciente.

**Validação**
- `CreateFichaInputSchema`

**Regras**
- `ficha_id` gerado automaticamente (timestamp `ddMMyyyyHHmm`);
- `status` padrão: `Em acompanhamento`;
- alta automática quando exames iniciais e caso-fonte forem todos `Não Reagente`;
- `user_id = "system"`.

**Retorno**
- `201`: ficha criada

---

### PUT `/api/fichas/:id`
Atualiza ficha.

**Validação**
- `UpdateFichaInputSchema`

**Regras**
- Merge entre dados atuais + payload para recalcular alta automática;
- se regra de alta for satisfeita e status enviado não for `Abandono`, status vira `Alta do Acompanhamento`;
- atualização parcial + `updated_at = CURRENT_TIMESTAMP`.

---

## 3) Dashboard

### GET `/api/dashboard`
Retorna agregações para os cards da home.

**Campos de retorno**
- `atendimentos_dia`
- `pendentes_coleta_backlog`
- `hiv_positivos_dia`
- `hep_b_positivos_dia`
- `hep_c_positivos_dia`

> Observação: os campos “*_dia” de positividade hoje representam total histórico interno, conforme SQL implementado.

---

## 4) Notificações

### GET `/api/notifications`
Lista notificações não lidas (`is_lida = 0`), limite 50, ordem decrescente.

### PUT `/api/notifications/:id/mark-read`
Marca notificação como lida (`is_lida = 1`).

Retorno:

```json
{ "success": true }
```

---

## 5) Relatórios

### GET `/api/relatorios`
Consulta fichas com filtros combináveis.

**Query params**
- `data_inicio` (obrigatório na prática de uso da tela)
- `data_fim` (obrigatório na prática de uso da tela)
- `hiv_positivo` (`true|false`)
- `hep_b_positivo` (`true|false`)
- `hep_c_positivo` (`true|false`)
- `hiv_caso_fonte_positivo` (`true|false`)
- `hep_b_caso_fonte_positivo` (`true|false`)
- `hep_c_caso_fonte_positivo` (`true|false`)
- `hiv_tr_caso_fonte_positivo` (`true|false`)
- `status` (texto)
- `acidente_externo` (`sim|nao`, default `nao`)

**Retorno**
- Lista de registros com `ficha_id`, nome paciente, data notificação, status e marcadores principais.

---

## 6) Pacientes para contato

### GET `/api/pacientes-contato/:dias`
Calcula pendências dinâmicas de contato por janela.

**Parâmetro de rota**
- `dias`: `30`, `90` ou `180`

**Regras principais**
- exclui status `Alta do Acompanhamento` e `Abandono`;
- considera somente acidentes internos (`is_acidente_externo_unicamp = 0`);
- exige condição de risco no caso-fonte (reagente ou desconhecido);
- aplica atraso mínimo por janela usando `julianday`.

**Erro**
- `400`: `{ "error": "Invalid dias parameter" }`

---

## 7) Exemplo de fluxo via API

1. `POST /api/patients`
2. `POST /api/patients/:patientId/fichas`
3. `PUT /api/fichas/:id` (evolução de exames)
4. `GET /api/dashboard`
5. `GET /api/relatorios?...`

