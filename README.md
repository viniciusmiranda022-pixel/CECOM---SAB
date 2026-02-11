## CECOM - Sistema de Acidentes Biológicos

Frontend (Vite):
```bash
npm install
npm run dev
```

Backend Python (FastAPI):
```bash
cp backend/.env.example backend/.env
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
export $(cat backend/.env | xargs)
uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}
```
