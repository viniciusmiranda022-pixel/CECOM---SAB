from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Base declarativa do SQLAlchemy."""


class Patient(Base):
    __tablename__ = "patients"
    __table_args__ = (
        Index("idx_patients_patient_id", "patient_id"),
        Index("idx_patients_user_id", "user_id"),
        Index("idx_patients_nome_civil", "nome_civil"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    patient_id: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    nome_civil: Mapped[str] = mapped_column(String, nullable=False)
    nome_social: Mapped[str | None] = mapped_column(String, nullable=True)
    data_nascimento: Mapped[date] = mapped_column(Date, nullable=False)
    sexo_nascimento: Mapped[str] = mapped_column(String, nullable=False)
    identidade_genero: Mapped[str] = mapped_column(String, nullable=False)
    escolaridade: Mapped[str] = mapped_column(String, nullable=False)
    raca_cor: Mapped[str] = mapped_column(String, nullable=False)
    is_gestante: Mapped[str] = mapped_column(String, nullable=False)
    nome_mae: Mapped[str] = mapped_column(String, nullable=False)
    cep: Mapped[str] = mapped_column(String, nullable=False)
    logradouro: Mapped[str] = mapped_column(String, nullable=False)
    bairro: Mapped[str] = mapped_column(String, nullable=False)
    cidade: Mapped[str] = mapped_column(String, nullable=False)
    numero: Mapped[str | None] = mapped_column(String, nullable=True)
    complemento: Mapped[str | None] = mapped_column(String, nullable=True)
    distrito: Mapped[str | None] = mapped_column(String, nullable=True)
    ddd: Mapped[str | None] = mapped_column(String, nullable=True)
    telefone_celular: Mapped[str | None] = mapped_column(String, nullable=True)
    telefone_residencial: Mapped[str | None] = mapped_column(String, nullable=True)
    ramal: Mapped[str | None] = mapped_column(String, nullable=True)
    ocupacao: Mapped[str] = mapped_column(String, nullable=False)
    ocupacao_outro: Mapped[str | None] = mapped_column(String, nullable=True)
    profissao: Mapped[str | None] = mapped_column(String, nullable=True)
    tempo_funcao: Mapped[str | None] = mapped_column(String, nullable=True)
    contrato_trabalho: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str | None] = mapped_column(String, nullable=True)
    user_id: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )


class Ficha(Base):
    __tablename__ = "fichas"
    __table_args__ = (
        Index("idx_fichas_ficha_id", "ficha_id"),
        Index("idx_fichas_patient_id", "patient_id"),
        Index("idx_fichas_status", "status"),
        Index("idx_fichas_user_id", "user_id"),
        Index("idx_fichas_data_hora_notificacao", "data_hora_notificacao"),
        Index("idx_fichas_is_acidente_externo", "is_acidente_externo_unicamp"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ficha_id: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id"), nullable=False)
    data_hora_notificacao: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    status: Mapped[str] = mapped_column(String, nullable=False, default="Em acompanhamento")
    is_acidente_externo_unicamp: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    data_hora_acidente: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    horas_trabalhadas: Mapped[str | None] = mapped_column(String, nullable=True)
    instituicao: Mapped[str | None] = mapped_column(String, nullable=True)
    instituicao_outro: Mapped[str | None] = mapped_column(String, nullable=True)
    primeiro_atendimento: Mapped[str | None] = mapped_column(String, nullable=True)
    local_acidente: Mapped[str | None] = mapped_column(String, nullable=True)
    local_acidente_outro: Mapped[str | None] = mapped_column(String, nullable=True)
    tipo_exposicao: Mapped[str | None] = mapped_column(String, nullable=True)
    tipo_exposicao_outro: Mapped[str | None] = mapped_column(String, nullable=True)
    circunstancia_acidente: Mapped[str | None] = mapped_column(String, nullable=True)
    agente_causador: Mapped[str | None] = mapped_column(String, nullable=True)
    material_organico: Mapped[str | None] = mapped_column(String, nullable=True)
    uso_epi_adequado: Mapped[str | None] = mapped_column(String, nullable=True)
    epi_luvas: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    epi_oculos: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    epi_mascara: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    epi_avental: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    epi_protecao: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    epi_bota: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    descricao_ocorrencia: Mapped[str | None] = mapped_column(Text, nullable=True)

    caso_fonte_conhecida: Mapped[str | None] = mapped_column(String, nullable=True)
    nome_caso_fonte: Mapped[str | None] = mapped_column(String, nullable=True)
    hc_pm: Mapped[str | None] = mapped_column(String, nullable=True)
    janela_imunologica: Mapped[str | None] = mapped_column(String, nullable=True)

    vacina_hepatite_b: Mapped[str | None] = mapped_column(String, nullable=True)
    vacina_dt: Mapped[str | None] = mapped_column(String, nullable=True)
    vacina_varicela: Mapped[str | None] = mapped_column(String, nullable=True)
    data_anti_hbs: Mapped[date | None] = mapped_column(Date, nullable=True)
    resultado_anti_hbs: Mapped[str | None] = mapped_column(String, nullable=True)
    titulacao: Mapped[str | None] = mapped_column(String, nullable=True)

    inicio_tarv: Mapped[date | None] = mapped_column(Date, nullable=True)
    inicio_tarv_apos_acidente: Mapped[str | None] = mapped_column(String, nullable=True)
    esquema_tarv: Mapped[str | None] = mapped_column(String, nullable=True)

    data_exame_0: Mapped[date | None] = mapped_column(Date, nullable=True)
    hiv_0: Mapped[str | None] = mapped_column(String, nullable=True)
    hbsag_0: Mapped[str | None] = mapped_column(String, nullable=True)
    anti_hbc_0: Mapped[str | None] = mapped_column(String, nullable=True)
    hepc_0: Mapped[str | None] = mapped_column(String, nullable=True)
    vhc_pcr_0: Mapped[str | None] = mapped_column(String, nullable=True)
    data_vhc_pcr_0: Mapped[date | None] = mapped_column(Date, nullable=True)

    data_exame_30: Mapped[date | None] = mapped_column(Date, nullable=True)
    hiv_30: Mapped[str | None] = mapped_column(String, nullable=True)
    hbsag_30: Mapped[str | None] = mapped_column(String, nullable=True)
    anti_hbc_30: Mapped[str | None] = mapped_column(String, nullable=True)
    hepc_30: Mapped[str | None] = mapped_column(String, nullable=True)

    data_exame_90: Mapped[date | None] = mapped_column(Date, nullable=True)
    hiv_90: Mapped[str | None] = mapped_column(String, nullable=True)
    hbsag_90: Mapped[str | None] = mapped_column(String, nullable=True)
    anti_hbc_90: Mapped[str | None] = mapped_column(String, nullable=True)
    hepc_90: Mapped[str | None] = mapped_column(String, nullable=True)

    data_exame_180: Mapped[date | None] = mapped_column(Date, nullable=True)
    hiv_180: Mapped[str | None] = mapped_column(String, nullable=True)
    hbsag_180: Mapped[str | None] = mapped_column(String, nullable=True)
    anti_hbc_180: Mapped[str | None] = mapped_column(String, nullable=True)
    hepc_180: Mapped[str | None] = mapped_column(String, nullable=True)

    tempo_tarv_dias: Mapped[str | None] = mapped_column(String, nullable=True)
    suspende_uso_tarv: Mapped[str | None] = mapped_column(String, nullable=True)
    novo_esquema_adotado: Mapped[str | None] = mapped_column(String, nullable=True)
    intolerancia: Mapped[str | None] = mapped_column(String, nullable=True)
    exames_momento_acidente_ast: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_momento_acidente_alt: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_momento_acidente_u: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_momento_acidente_cr: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_momento_acidente_hmg: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_momento_acidente_alteracao: Mapped[str | None] = mapped_column(String, nullable=True)
    exames_apos_tarv_ast: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_apos_tarv_alt: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_apos_tarv_u: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_apos_tarv_cr: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_apos_tarv_hmg: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    exames_apos_tarv_alteracoes: Mapped[str | None] = mapped_column(String, nullable=True)

    parecer_acidente: Mapped[str | None] = mapped_column(String, nullable=True)
    profissional_atendimento: Mapped[str | None] = mapped_column(String, nullable=True)
    cat: Mapped[str | None] = mapped_column(String, nullable=True)
    primeira_convocacao: Mapped[str | None] = mapped_column(String, nullable=True)
    segunda_convocacao: Mapped[str | None] = mapped_column(String, nullable=True)
    terceira_convocacao: Mapped[str | None] = mapped_column(String, nullable=True)

    outras_observacoes: Mapped[str | None] = mapped_column(Text, nullable=True)

    caso_fonte_data_exame: Mapped[str | None] = mapped_column(String, nullable=True)
    caso_fonte_hiv_tr: Mapped[str | None] = mapped_column(String, nullable=True)
    caso_fonte_hiv: Mapped[str | None] = mapped_column(String, nullable=True)
    caso_fonte_hbsag: Mapped[str | None] = mapped_column(String, nullable=True)
    caso_fonte_anti_hbc: Mapped[str | None] = mapped_column(String, nullable=True)
    caso_fonte_hepc: Mapped[str | None] = mapped_column(String, nullable=True)
    esquema_tarv_outro: Mapped[str | None] = mapped_column(String, nullable=True)
    vacinas_indicadas: Mapped[str | None] = mapped_column(String, nullable=True)
    email_pas: Mapped[str | None] = mapped_column(String, nullable=True)

    user_id: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )


class SMTPConfig(Base):
    __tablename__ = "smtp_config"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    servidor_smtp: Mapped[str] = mapped_column(String, nullable=False)
    porta: Mapped[int] = mapped_column(Integer, nullable=False)
    usuario: Mapped[str] = mapped_column(String, nullable=False)
    senha: Mapped[str] = mapped_column(String, nullable=False)
    uso_tls_ssl: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    email_remetente: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (
        Index("idx_notifications_patient_id", "patient_id"),
        Index("idx_notifications_ficha_id", "ficha_id"),
        Index("idx_notifications_is_lida", "is_lida"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id"), nullable=False)
    ficha_id: Mapped[int] = mapped_column(ForeignKey("fichas.id"), nullable=False)
    mensagem: Mapped[str] = mapped_column(Text, nullable=False)
    is_lida: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.current_timestamp())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )
