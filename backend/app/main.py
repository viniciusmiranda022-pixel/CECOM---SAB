import os
import sqlite3
import unicodedata
from datetime import datetime
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import get_session
from backend.app.services.notification_service import NotificationService
from backend.app.services.reports_service import ReportsService

load_dotenv()

DB_PATH = os.getenv("SQLITE_DB_PATH", "db/local.db")
FILES_DIR = os.getenv("FILES_DIR", "backend/files")

Path(FILES_DIR).mkdir(parents=True, exist_ok=True)

app = FastAPI(title="CECOM Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def normalize_text(value: str) -> str:
    return "".join(
        char for char in unicodedata.normalize("NFD", value.lower()) if unicodedata.category(char) != "Mn"
    )


# Ported business rule: generateNextPatientId

def generate_next_patient_id(conn: sqlite3.Connection) -> str:
    row = conn.execute("SELECT patient_id FROM patients ORDER BY id DESC LIMIT 1").fetchone()
    if row is None:
        return "0001"

    next_id = int(row["patient_id"]) + 1
    return str(next_id).zfill(4)


# Ported business rule: generateFichaId

def generate_ficha_id(now: datetime | None = None) -> str:
    current = now or datetime.now()
    return current.strftime("%d%m%Y%H%M")


# Ported business rule: shouldGetAlta

def should_get_alta(data: dict[str, Any]) -> bool:
    professional_negative = (
        data.get("hiv_0") == "Não Reagente"
        and data.get("hbsag_0") == "Não Reagente"
        and data.get("hepc_0") == "Não Reagente"
    )
    source_negative = (
        data.get("caso_fonte_hiv") == "Não Reagente"
        and data.get("caso_fonte_hbsag") == "Não Reagente"
        and data.get("caso_fonte_hepc") == "Não Reagente"
    )
    return professional_negative and source_negative


@app.get("/api/patients")
def get_patients(search: str | None = Query(default=None)):
    conn = get_db()
    try:
        rows = conn.execute("SELECT * FROM patients ORDER BY created_at DESC").fetchall()
        if not search:
            return [dict(row) for row in rows]

        normalized_search = normalize_text(search)
        filtered = []
        for row in rows:
            name = row["nome_civil"] or ""
            if normalized_search in normalize_text(name):
                filtered.append(dict(row))
        return filtered
    finally:
        conn.close()


@app.get("/api/fichas")
def get_fichas():
    conn = get_db()
    try:
        rows = conn.execute("SELECT * FROM fichas ORDER BY created_at DESC").fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


@app.get("/api/fichas/{ficha_id}")
def get_ficha_by_id(ficha_id: int):
    conn = get_db()
    try:
        row = conn.execute("SELECT * FROM fichas WHERE id = ?", (ficha_id,)).fetchone()
        if row is None:
            return JSONResponse(status_code=404, content={"error": "Ficha not found"})
        return dict(row)
    finally:
        conn.close()


@app.get("/api/dashboard")
def get_dashboard():
    db = get_session()
    try:
        return ReportsService.get_dashboard_metrics(db)
    finally:
        db.close()


@app.get("/api/notifications")
def get_notifications():
    db = get_session()
    try:
        return NotificationService.get_unread_notifications(db)
    finally:
        db.close()


@app.put("/api/notifications/{notification_id}/mark-read")
def mark_notification_as_read(notification_id: int):
    db = get_session()
    try:
        updated = NotificationService.mark_as_read(db, notification_id)
        if not updated:
            return JSONResponse(status_code=404, content={"error": "Notification not found"})
        return {"success": True}
    finally:
        db.close()


@app.get("/api/relatorios")
def get_relatorios(
    data_inicio: str,
    data_fim: str,
    hiv_positivo: bool = False,
    hep_b_positivo: bool = False,
    hep_c_positivo: bool = False,
    hiv_caso_fonte_positivo: bool = False,
    hep_b_caso_fonte_positivo: bool = False,
    hep_c_caso_fonte_positivo: bool = False,
    hiv_tr_caso_fonte_positivo: bool = False,
    status: str | None = None,
    acidente_externo: str = "nao",
):
    db = get_session()
    try:
        return ReportsService.get_relatorios(
            db,
            data_inicio=data_inicio,
            data_fim=data_fim,
            hiv_positivo=hiv_positivo,
            hep_b_positivo=hep_b_positivo,
            hep_c_positivo=hep_c_positivo,
            hiv_caso_fonte_positivo=hiv_caso_fonte_positivo,
            hep_b_caso_fonte_positivo=hep_b_caso_fonte_positivo,
            hep_c_caso_fonte_positivo=hep_c_caso_fonte_positivo,
            hiv_tr_caso_fonte_positivo=hiv_tr_caso_fonte_positivo,
            status=status,
            acidente_externo=acidente_externo,
        )
    finally:
        db.close()


@app.get("/api/pacientes-contato/{dias}")
def get_pacientes_contato(dias: str):
    db = get_session()
    try:
        return ReportsService.get_pacientes_contato(db, dias)
    except ValueError as exc:
        return JSONResponse(status_code=400, content={"error": str(exc)})
    finally:
        db.close()


@app.get("/health")
def healthcheck():
    return {"status": "ok", "db_path": DB_PATH, "files_dir": FILES_DIR}
