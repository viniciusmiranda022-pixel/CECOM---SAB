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
    conn = get_db()
    try:
        today = datetime.now().strftime("%Y-%m-%d")

        atendimentos_dia = conn.execute(
            """
            SELECT COUNT(*) as count FROM fichas
            WHERE DATE(data_hora_notificacao) = ?
            AND is_acidente_externo_unicamp = 0
            """,
            (today,),
        ).fetchone()

        pendentes_coleta = conn.execute(
            """
            SELECT COUNT(*) as count FROM fichas
            WHERE is_acidente_externo_unicamp = 0
            AND status NOT IN ('Alta do Acompanhamento', 'Abandono')
            AND (
              caso_fonte_hiv = 'Reagente' OR
              caso_fonte_hbsag = 'Reagente' OR
              caso_fonte_hepc = 'Reagente' OR
              caso_fonte_conhecida = 'não'
            )
            AND (
              (data_exame_30 IS NULL AND julianday('now') - julianday(data_hora_notificacao) >= 31) OR
              (data_exame_30 IS NOT NULL AND data_exame_90 IS NULL AND julianday('now') - julianday(data_exame_30) >= 61) OR
              (data_exame_90 IS NOT NULL AND data_exame_180 IS NULL AND julianday('now') - julianday(data_exame_90) >= 91)
            )
            """
        ).fetchone()

        hiv_positivos = conn.execute(
            """
            SELECT COUNT(*) as count FROM fichas
            WHERE hiv_0 = 'Reagente'
            AND is_acidente_externo_unicamp = 0
            """
        ).fetchone()

        hep_b_positivos = conn.execute(
            """
            SELECT COUNT(*) as count FROM fichas
            WHERE hbsag_0 = 'Reagente'
            AND is_acidente_externo_unicamp = 0
            """
        ).fetchone()

        hep_c_positivos = conn.execute(
            """
            SELECT COUNT(*) as count FROM fichas
            WHERE hepc_0 = 'Reagente'
            AND is_acidente_externo_unicamp = 0
            """
        ).fetchone()

        return {
            "atendimentos_dia": atendimentos_dia["count"] if atendimentos_dia else 0,
            "pendentes_coleta_backlog": pendentes_coleta["count"] if pendentes_coleta else 0,
            "hiv_positivos_dia": hiv_positivos["count"] if hiv_positivos else 0,
            "hep_b_positivos_dia": hep_b_positivos["count"] if hep_b_positivos else 0,
            "hep_c_positivos_dia": hep_c_positivos["count"] if hep_c_positivos else 0,
        }
    finally:
        conn.close()


@app.get("/api/notifications")
def get_notifications():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM notifications WHERE is_lida = 0 ORDER BY created_at DESC LIMIT 50"
        ).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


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
    conn = get_db()
    try:
        query = """
            SELECT
              f.ficha_id,
              p.nome_civil as patient_name,
              f.data_hora_notificacao,
              f.status,
              f.hiv_0,
              f.hbsag_0,
              f.hepc_0,
              f.is_acidente_externo_unicamp
            FROM fichas f
            JOIN patients p ON f.patient_id = p.id
            WHERE DATE(f.data_hora_notificacao) BETWEEN ? AND ?
        """

        params: list[Any] = [data_inicio, data_fim]

        if acidente_externo == "sim":
            query += " AND f.is_acidente_externo_unicamp = 1"
        elif acidente_externo == "nao":
            query += " AND f.is_acidente_externo_unicamp = 0"

        if status:
            query += " AND f.status = ?"
            params.append(status)

        if hiv_positivo:
            query += " AND f.hiv_0 = 'Reagente'"
        if hep_b_positivo:
            query += " AND f.hbsag_0 = 'Reagente'"
        if hep_c_positivo:
            query += " AND f.hepc_0 = 'Reagente'"
        if hiv_tr_caso_fonte_positivo:
            query += " AND f.caso_fonte_hiv_tr = 'Reagente'"
        if hiv_caso_fonte_positivo:
            query += " AND f.caso_fonte_hiv = 'Reagente'"
        if hep_b_caso_fonte_positivo:
            query += " AND f.caso_fonte_hbsag = 'Reagente'"
        if hep_c_caso_fonte_positivo:
            query += " AND f.caso_fonte_hepc = 'Reagente'"

        query += " ORDER BY f.data_hora_notificacao DESC"

        rows = conn.execute(query, params).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


@app.get("/api/pacientes-contato/{dias}")
def get_pacientes_contato(dias: str):
    conn = get_db()
    try:
        if dias == "30":
            query = """
                SELECT
                  f.ficha_id,
                  f.patient_id,
                  p.nome_civil,
                  p.nome_mae,
                  p.data_nascimento,
                  p.ddd,
                  p.telefone_celular,
                  f.data_hora_notificacao,
                  '30' as dias_janela
                FROM fichas f
                JOIN patients p ON f.patient_id = p.id
                WHERE f.status NOT IN ('Alta do Acompanhamento', 'Abandono')
                AND f.is_acidente_externo_unicamp = 0
                AND f.data_exame_30 IS NULL
                AND (
                  f.caso_fonte_hiv = 'Reagente' OR
                  f.caso_fonte_hbsag = 'Reagente' OR
                  f.caso_fonte_hepc = 'Reagente' OR
                  f.caso_fonte_conhecida = 'não'
                )
                AND julianday('now') - julianday(f.data_hora_notificacao) >= 31
                ORDER BY f.data_hora_notificacao ASC
            """
        elif dias == "90":
            query = """
                SELECT
                  f.ficha_id,
                  f.patient_id,
                  p.nome_civil,
                  p.nome_mae,
                  p.data_nascimento,
                  p.ddd,
                  p.telefone_celular,
                  f.data_hora_notificacao,
                  '90' as dias_janela
                FROM fichas f
                JOIN patients p ON f.patient_id = p.id
                WHERE f.status NOT IN ('Alta do Acompanhamento', 'Abandono')
                AND f.is_acidente_externo_unicamp = 0
                AND f.data_exame_30 IS NOT NULL
                AND f.data_exame_90 IS NULL
                AND (
                  f.caso_fonte_hiv = 'Reagente' OR
                  f.caso_fonte_hbsag = 'Reagente' OR
                  f.caso_fonte_hepc = 'Reagente' OR
                  f.caso_fonte_conhecida = 'não'
                )
                AND julianday('now') - julianday(f.data_exame_30) >= 61
                ORDER BY f.data_exame_30 ASC
            """
        elif dias == "180":
            query = """
                SELECT
                  f.ficha_id,
                  f.patient_id,
                  p.nome_civil,
                  p.nome_mae,
                  p.data_nascimento,
                  p.ddd,
                  p.telefone_celular,
                  f.data_hora_notificacao,
                  '180' as dias_janela
                FROM fichas f
                JOIN patients p ON f.patient_id = p.id
                WHERE f.status NOT IN ('Alta do Acompanhamento', 'Abandono')
                AND f.is_acidente_externo_unicamp = 0
                AND f.data_exame_90 IS NOT NULL
                AND f.data_exame_180 IS NULL
                AND (
                  f.caso_fonte_hiv = 'Reagente' OR
                  f.caso_fonte_hbsag = 'Reagente' OR
                  f.caso_fonte_hepc = 'Reagente' OR
                  f.caso_fonte_conhecida = 'não'
                )
                AND julianday('now') - julianday(f.data_exame_90) >= 91
                ORDER BY f.data_exame_90 ASC
            """
        else:
            return JSONResponse(status_code=400, content={"error": "Invalid dias parameter"})

        rows = conn.execute(query).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


@app.get("/health")
def healthcheck():
    return {"status": "ok", "db_path": DB_PATH, "files_dir": FILES_DIR}
