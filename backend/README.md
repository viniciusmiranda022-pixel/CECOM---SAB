## Backend Python (FastAPI)

Configuração local via `.env` (substitui bindings do `wrangler.json` no backend):

```bash
cp backend/.env.example backend/.env
```

Variáveis:
- `PORT`: porta de execução do servidor
- `SQLITE_DB_PATH`: caminho para arquivo SQLite
- `FILES_DIR`: diretório local para arquivos auxiliares

Executar:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
export $(cat backend/.env | xargs)
uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}
```

## Decisão sobre geração de PDF

A dependência `jspdf` permanece no frontend para preservar a UX atual. Nesta etapa não houve migração de geração de PDF para o backend Python.
