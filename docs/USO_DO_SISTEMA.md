# Guia de Uso do Sistema

Este guia descreve o uso funcional da aplicação CECOM para operadores e administradores locais.

## 1. Navegação principal

A barra superior oferece acesso às áreas:

- **Indicadores** (`/dashboard`)
- **Pacientes** (`/patients`)
- **Relatórios** (`/relatorios`)
- **Notificações** (ícone de sino)

## 2. Dashboard

A tela inicial consolida indicadores-chave.

### Cards principais

1. **Atendimentos do Dia**
   - Mostra total diário de fichas internas.
   - Atalho para relatório filtrado no dia corrente.

2. **Pendentes de Coleta**
   - Mostra backlog de fichas em atraso para janelas 30/90/180.
   - Atalho para relatório filtrado por status.

3. **HIV Reagente / Hepatite B Reagente / Hepatite C Reagente**
   - Total de registros internos com reagência no baseline.
   - Cada card pode abrir relatório com filtro relacionado.

### Pendências por janela

A dashboard também consulta:

- `/api/pacientes-contato/30`
- `/api/pacientes-contato/90`
- `/api/pacientes-contato/180`

Permitindo exibir pacientes que requerem contato para coleta pendente.

## 3. Gestão de Pacientes

## 3.1 Listagem

Na tela **Pacientes**:

- Busca por nome civil;
- Visualização de identificador (`patient_id`);
- Acesso rápido ao detalhe de cada paciente.

## 3.2 Cadastro

Em **Novo paciente**:

- Preencha dados civis, endereço e contato;
- Informe informações ocupacionais e contratuais;
- Salve para gerar identificador único automaticamente.

Observação: o sistema pode inferir `DDD` a partir dos telefones quando ausente no payload.

## 3.3 Edição

Na tela de edição do paciente:

- Atualize campos necessários;
- O sistema preserva campos de controle e atualiza timestamp de modificação.

## 4. Gestão de Fichas

## 4.1 Criar ficha

No contexto de um paciente, inicie uma nova ficha:

- Dados do acidente;
- Informações do caso-fonte;
- Conduta terapêutica;
- Exames do dia 0 e janelas seguintes.

### Regra automática de status

Se os exames iniciais do profissional e do caso-fonte estiverem todos como **Não Reagente**, a ficha recebe automaticamente:

- `Alta do Acompanhamento`

Caso contrário, permanece como `Em acompanhamento` (ou status enviado).

## 4.2 Editar ficha

Ao atualizar uma ficha:

- Campos são atualizados parcialmente;
- A regra de alta é reavaliada com base no estado atual + alterações;
- Se status explícito for `Abandono`, ele é preservado.

## 4.3 Visualizar ficha

Na visualização de ficha:

- Exibe campos clínicos preenchidos;
- Permite impressão da página.

## 5. Relatórios

A tela de relatórios permite filtros combinados por:

- Período (início/fim)
- Status
- HIV/HepB/HepC reagente (profissional)
- HIV/HepB/HepC reagente (caso-fonte)
- HIV TR reagente (caso-fonte)
- Acidente externo (sim/não)

Uso recomendado:

1. Definir período;
2. Marcar filtros de interesse;
3. Executar consulta;
4. Avaliar resultados ordenados por data de notificação.

## 6. Notificações

O sino no topo mostra notificações não lidas.

- Fonte: tabela `notifications`;
- Exibição limitada às 50 mais recentes não lidas;
- Ação de marcação como lida via endpoint dedicado.

## 7. Fluxo operacional recomendado (dia a dia)

1. Abrir dashboard e revisar pendências;
2. Buscar paciente existente ou cadastrar novo;
3. Criar ficha de notificação inicial;
4. Atualizar exames nas janelas apropriadas;
5. Usar relatório para auditoria periódica;
6. Verificar notificações pendentes.

## 8. Erros comuns de operação local

### Página abre, mas API retorna erro de tabela ausente

Sintoma no terminal:

- `D1_ERROR: no such table: fichas`
- `D1_ERROR: no such table: notifications`

Ação:

- aplicar migrações D1 local (`db/migrations/1.sql`, `2.sql`, `3.sql`).

### Build não funciona por arquivo de tipo ausente

Sintoma:

- `Cannot find type definition file './worker-configuration.d.ts'`

Ação:

- executar `npm run cf-typegen`.

## 9. Ambiente de produção/implantação

Este projeto foi preparado para fluxo Cloudflare (Worker + D1). Para implantação desktop com executável é necessário adicionar camada de empacotamento (ex.: Tauri/Electron), que não está presente no repositório atual.
