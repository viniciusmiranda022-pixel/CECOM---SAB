from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import and_, func, literal, not_, or_, select
from sqlalchemy.orm import Session

from backend.app.models import Ficha, Patient


class ReportsService:
    """Serviço para agregações de dashboard e consultas de relatórios."""

    @staticmethod
    def get_dashboard_metrics(db: Session) -> dict[str, int]:
        today = datetime.now().strftime("%Y-%m-%d")

        atendimentos_dia = db.execute(
            select(func.count().label("count")).where(
                and_(
                    func.date(Ficha.data_hora_notificacao) == today,
                    Ficha.is_acidente_externo_unicamp.is_(False),
                )
            )
        ).scalar_one()

        followup_filter = or_(
            Ficha.caso_fonte_hiv == "Reagente",
            Ficha.caso_fonte_hbsag == "Reagente",
            Ficha.caso_fonte_hepc == "Reagente",
            Ficha.caso_fonte_conhecida == "não",
        )

        pendentes_coleta = db.execute(
            select(func.count().label("count")).where(
                and_(
                    Ficha.is_acidente_externo_unicamp.is_(False),
                    not_(Ficha.status.in_(["Alta do Acompanhamento", "Abandono"])),
                    followup_filter,
                    or_(
                        and_(
                            Ficha.data_exame_30.is_(None),
                            (func.julianday("now") - func.julianday(Ficha.data_hora_notificacao)) >= 31,
                        ),
                        and_(
                            Ficha.data_exame_30.is_not(None),
                            Ficha.data_exame_90.is_(None),
                            (func.julianday("now") - func.julianday(Ficha.data_exame_30)) >= 61,
                        ),
                        and_(
                            Ficha.data_exame_90.is_not(None),
                            Ficha.data_exame_180.is_(None),
                            (func.julianday("now") - func.julianday(Ficha.data_exame_90)) >= 91,
                        ),
                    ),
                )
            )
        ).scalar_one()

        hiv_positivos = db.execute(
            select(func.count().label("count")).where(
                and_(Ficha.hiv_0 == "Reagente", Ficha.is_acidente_externo_unicamp.is_(False))
            )
        ).scalar_one()

        hep_b_positivos = db.execute(
            select(func.count().label("count")).where(
                and_(Ficha.hbsag_0 == "Reagente", Ficha.is_acidente_externo_unicamp.is_(False))
            )
        ).scalar_one()

        hep_c_positivos = db.execute(
            select(func.count().label("count")).where(
                and_(Ficha.hepc_0 == "Reagente", Ficha.is_acidente_externo_unicamp.is_(False))
            )
        ).scalar_one()

        return {
            "atendimentos_dia": atendimentos_dia,
            "pendentes_coleta_backlog": pendentes_coleta,
            "hiv_positivos_dia": hiv_positivos,
            "hep_b_positivos_dia": hep_b_positivos,
            "hep_c_positivos_dia": hep_c_positivos,
        }

    @staticmethod
    def get_relatorios(
        db: Session,
        *,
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
    ) -> list[dict[str, Any]]:
        stmt = (
            select(
                Ficha.ficha_id,
                Patient.nome_civil.label("patient_name"),
                Ficha.data_hora_notificacao,
                Ficha.status,
                Ficha.hiv_0,
                Ficha.hbsag_0,
                Ficha.hepc_0,
                Ficha.is_acidente_externo_unicamp,
            )
            .join(Patient, Ficha.patient_id == Patient.id)
            .where(func.date(Ficha.data_hora_notificacao).between(data_inicio, data_fim))
        )

        if acidente_externo == "sim":
            stmt = stmt.where(Ficha.is_acidente_externo_unicamp.is_(True))
        elif acidente_externo == "nao":
            stmt = stmt.where(Ficha.is_acidente_externo_unicamp.is_(False))

        if status:
            stmt = stmt.where(Ficha.status == status)

        if hiv_positivo:
            stmt = stmt.where(Ficha.hiv_0 == "Reagente")
        if hep_b_positivo:
            stmt = stmt.where(Ficha.hbsag_0 == "Reagente")
        if hep_c_positivo:
            stmt = stmt.where(Ficha.hepc_0 == "Reagente")
        if hiv_tr_caso_fonte_positivo:
            stmt = stmt.where(Ficha.caso_fonte_hiv_tr == "Reagente")
        if hiv_caso_fonte_positivo:
            stmt = stmt.where(Ficha.caso_fonte_hiv == "Reagente")
        if hep_b_caso_fonte_positivo:
            stmt = stmt.where(Ficha.caso_fonte_hbsag == "Reagente")
        if hep_c_caso_fonte_positivo:
            stmt = stmt.where(Ficha.caso_fonte_hepc == "Reagente")

        stmt = stmt.order_by(Ficha.data_hora_notificacao.desc())
        rows = db.execute(stmt).mappings().all()
        return [dict(row) for row in rows]

    @staticmethod
    def get_pacientes_contato(db: Session, dias: str) -> list[dict[str, Any]]:
        base_stmt = (
            select(
                Ficha.ficha_id,
                Ficha.patient_id,
                Patient.nome_civil,
                Patient.nome_mae,
                Patient.data_nascimento,
                Patient.ddd,
                Patient.telefone_celular,
                Ficha.data_hora_notificacao,
            )
            .join(Patient, Ficha.patient_id == Patient.id)
            .where(
                and_(
                    not_(Ficha.status.in_(["Alta do Acompanhamento", "Abandono"])),
                    Ficha.is_acidente_externo_unicamp.is_(False),
                    or_(
                        Ficha.caso_fonte_hiv == "Reagente",
                        Ficha.caso_fonte_hbsag == "Reagente",
                        Ficha.caso_fonte_hepc == "Reagente",
                        Ficha.caso_fonte_conhecida == "não",
                    ),
                )
            )
        )

        if dias == "30":
            stmt = base_stmt.where(
                and_(
                    Ficha.data_exame_30.is_(None),
                    (func.julianday("now") - func.julianday(Ficha.data_hora_notificacao)) >= 31,
                )
            ).order_by(Ficha.data_hora_notificacao.asc())
        elif dias == "90":
            stmt = base_stmt.where(
                and_(
                    Ficha.data_exame_30.is_not(None),
                    Ficha.data_exame_90.is_(None),
                    (func.julianday("now") - func.julianday(Ficha.data_exame_30)) >= 61,
                )
            ).order_by(Ficha.data_exame_30.asc())
        elif dias == "180":
            stmt = base_stmt.where(
                and_(
                    Ficha.data_exame_90.is_not(None),
                    Ficha.data_exame_180.is_(None),
                    (func.julianday("now") - func.julianday(Ficha.data_exame_90)) >= 91,
                )
            ).order_by(Ficha.data_exame_90.asc())
        else:
            raise ValueError("Invalid dias parameter")

        stmt = stmt.add_columns(literal(dias).label("dias_janela"))
        rows = db.execute(stmt).mappings().all()
        return [dict(row) for row in rows]
