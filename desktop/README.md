# Shell desktop (PySide6 + QWebEngineView)

## Decisão arquitetural
Foi adotada a **Opção 1**: preservar 100% do layout atual, carregando o frontend React existente dentro de uma janela desktop via `QWebEngineView`.

## Inventário de telas e componente principal

### `components/Layout.tsx`
- Barra superior com logos CECOM/Unicamp.
- Navegação principal para: **Indicadores**, **Pacientes** e **Relatórios**.
- Ícone de notificações com dropdown alimentado por `/api/notifications`.
- Área de conteúdo via `<Outlet />` para renderizar as páginas.

### `pages/*`
- `Dashboard.tsx`: indicadores do dia, pendências e contatos de 30/90/180 dias; consome `/api/dashboard` e `/api/pacientes-contato/{dias}`.
- `Patients.tsx`: listagem de pacientes com ações de navegação para detalhes/edição.
- `PatientForm.tsx`: cadastro de paciente (POST em `/api/patients`).
- `PatientEdit.tsx`: edição de paciente existente.
- `PatientDetail.tsx`: visão detalhada do paciente e histórico de fichas.
- `FichaForm.tsx`: criação de ficha de atendimento (acidente biológico) em múltiplas seções.
- `FichaEdit.tsx`: edição de ficha existente.
- `FichaDetail.tsx`: visualização completa da ficha e informações clínicas.
- `Reports.tsx`: filtros avançados e geração de relatórios analíticos.

## Uso

### Pré-requisitos
- Python 3.10+
- `PySide6` instalado no ambiente

### Execução (prioridade HTTP, fallback para arquivo local)

```bash
python desktop/main.py --host 127.0.0.1 --port 4173 --build-dir dist
```

A shell tenta carregar nesta ordem:
1. `http://127.0.0.1:<porta>`
2. `file://<build-dir>/index.html`
