from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict


class ORMBaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class PatientSchema(ORMBaseSchema):
    id: int
    patient_id: str
    nome_civil: str
    nome_social: Optional[str] = None
    data_nascimento: str
    sexo_nascimento: str
    identidade_genero: str
    escolaridade: str
    raca_cor: str
    is_gestante: str
    nome_mae: str
    cep: str
    logradouro: str
    bairro: str
    cidade: str
    numero: Optional[str] = None
    complemento: Optional[str] = None
    distrito: Optional[str] = None
    ddd: Optional[str] = None
    telefone_celular: Optional[str] = None
    telefone_residencial: Optional[str] = None
    ramal: Optional[str] = None
    ocupacao: str
    ocupacao_outro: Optional[str] = None
    profissao: Optional[str] = None
    tempo_funcao: Optional[str] = None
    contrato_trabalho: str
    email: Optional[str] = None
    user_id: str
    created_at: str
    updated_at: str


class FichaSchema(ORMBaseSchema):
    id: int
    ficha_id: str
    patient_id: int
    data_hora_notificacao: str
    status: str
    is_acidente_externo_unicamp: int

    data_hora_acidente: Optional[str] = None
    horas_trabalhadas: Optional[str] = None
    instituicao: Optional[str] = None
    instituicao_outro: Optional[str] = None
    primeiro_atendimento: Optional[str] = None
    local_acidente: Optional[str] = None
    local_acidente_outro: Optional[str] = None
    tipo_exposicao: Optional[str] = None
    tipo_exposicao_outro: Optional[str] = None
    circunstancia_acidente: Optional[str] = None
    agente_causador: Optional[str] = None
    material_organico: Optional[str] = None
    uso_epi_adequado: Optional[str] = None
    epi_luvas: Optional[int] = None
    epi_oculos: Optional[int] = None
    epi_mascara: Optional[int] = None
    epi_avental: Optional[int] = None
    epi_protecao: Optional[int] = None
    epi_bota: Optional[int] = None
    descricao_ocorrencia: Optional[str] = None

    caso_fonte_conhecida: Optional[str] = None
    nome_caso_fonte: Optional[str] = None
    hc_pm: Optional[str] = None
    janela_imunologica: Optional[str] = None

    vacina_hepatite_b: Optional[str] = None
    vacina_dt: Optional[str] = None
    vacina_varicela: Optional[str] = None
    data_anti_hbs: Optional[str] = None
    resultado_anti_hbs: Optional[str] = None
    titulacao: Optional[str] = None

    inicio_tarv: Optional[str] = None
    inicio_tarv_apos_acidente: Optional[str] = None
    esquema_tarv: Optional[str] = None

    data_exame_0: Optional[str] = None
    hiv_0: Optional[str] = None
    hbsag_0: Optional[str] = None
    anti_hbc_0: Optional[str] = None
    hepc_0: Optional[str] = None
    vhc_pcr_0: Optional[str] = None
    data_vhc_pcr_0: Optional[str] = None

    data_exame_30: Optional[str] = None
    hiv_30: Optional[str] = None
    hbsag_30: Optional[str] = None
    anti_hbc_30: Optional[str] = None
    hepc_30: Optional[str] = None

    data_exame_90: Optional[str] = None
    hiv_90: Optional[str] = None
    hbsag_90: Optional[str] = None
    anti_hbc_90: Optional[str] = None
    hepc_90: Optional[str] = None

    data_exame_180: Optional[str] = None
    hiv_180: Optional[str] = None
    hbsag_180: Optional[str] = None
    anti_hbc_180: Optional[str] = None
    hepc_180: Optional[str] = None

    tempo_tarv_dias: Optional[str] = None
    suspende_uso_tarv: Optional[str] = None
    novo_esquema_adotado: Optional[str] = None
    intolerancia: Optional[str] = None
    exames_momento_acidente_ast: Optional[int] = None
    exames_momento_acidente_alt: Optional[int] = None
    exames_momento_acidente_u: Optional[int] = None
    exames_momento_acidente_cr: Optional[int] = None
    exames_momento_acidente_hmg: Optional[int] = None
    exames_momento_acidente_alteracao: Optional[str] = None
    exames_apos_tarv_ast: Optional[int] = None
    exames_apos_tarv_alt: Optional[int] = None
    exames_apos_tarv_u: Optional[int] = None
    exames_apos_tarv_cr: Optional[int] = None
    exames_apos_tarv_hmg: Optional[int] = None
    exames_apos_tarv_alteracoes: Optional[str] = None

    parecer_acidente: Optional[str] = None
    profissional_atendimento: Optional[str] = None
    cat: Optional[str] = None
    primeira_convocacao: Optional[str] = None
    segunda_convocacao: Optional[str] = None
    terceira_convocacao: Optional[str] = None

    outras_observacoes: Optional[str] = None

    caso_fonte_data_exame: Optional[str] = None
    caso_fonte_hiv_tr: Optional[str] = None
    caso_fonte_hiv: Optional[str] = None
    caso_fonte_hbsag: Optional[str] = None
    caso_fonte_anti_hbc: Optional[str] = None
    caso_fonte_hepc: Optional[str] = None
    esquema_tarv_outro: Optional[str] = None
    vacinas_indicadas: Optional[str] = None
    email_pas: Optional[str] = None

    user_id: str
    created_at: str
    updated_at: str


class CreatePatientInputSchema(ORMBaseSchema):
    nome_civil: str
    nome_social: Optional[str] = None
    data_nascimento: str
    sexo_nascimento: str
    identidade_genero: str
    escolaridade: str
    raca_cor: str
    is_gestante: str
    nome_mae: str
    cep: str
    logradouro: str
    bairro: str
    cidade: str
    numero: Optional[str] = None
    complemento: Optional[str] = None
    distrito: Optional[str] = None
    ddd: Optional[str] = None
    telefone_celular: Optional[str] = None
    telefone_residencial: Optional[str] = None
    ramal: Optional[str] = None
    ocupacao: str
    ocupacao_outro: Optional[str] = None
    profissao: Optional[str] = None
    tempo_funcao: Optional[str] = None
    contrato_trabalho: str
    email: Optional[str] = None


class CreateFichaInputSchema(ORMBaseSchema):
    patient_id: int
    data_hora_notificacao: str
    status: str
    is_acidente_externo_unicamp: int

    data_hora_acidente: Optional[str] = None
    horas_trabalhadas: Optional[str] = None
    instituicao: Optional[str] = None
    instituicao_outro: Optional[str] = None
    primeiro_atendimento: Optional[str] = None
    local_acidente: Optional[str] = None
    local_acidente_outro: Optional[str] = None
    tipo_exposicao: Optional[str] = None
    tipo_exposicao_outro: Optional[str] = None
    circunstancia_acidente: Optional[str] = None
    agente_causador: Optional[str] = None
    material_organico: Optional[str] = None
    uso_epi_adequado: Optional[str] = None
    epi_luvas: Optional[int] = None
    epi_oculos: Optional[int] = None
    epi_mascara: Optional[int] = None
    epi_avental: Optional[int] = None
    epi_protecao: Optional[int] = None
    epi_bota: Optional[int] = None
    descricao_ocorrencia: Optional[str] = None

    caso_fonte_conhecida: Optional[str] = None
    nome_caso_fonte: Optional[str] = None
    hc_pm: Optional[str] = None
    janela_imunologica: Optional[str] = None

    vacina_hepatite_b: Optional[str] = None
    vacina_dt: Optional[str] = None
    vacina_varicela: Optional[str] = None
    data_anti_hbs: Optional[str] = None
    resultado_anti_hbs: Optional[str] = None
    titulacao: Optional[str] = None

    inicio_tarv: Optional[str] = None
    inicio_tarv_apos_acidente: Optional[str] = None
    esquema_tarv: Optional[str] = None

    data_exame_0: Optional[str] = None
    hiv_0: Optional[str] = None
    hbsag_0: Optional[str] = None
    anti_hbc_0: Optional[str] = None
    hepc_0: Optional[str] = None
    vhc_pcr_0: Optional[str] = None
    data_vhc_pcr_0: Optional[str] = None

    data_exame_30: Optional[str] = None
    hiv_30: Optional[str] = None
    hbsag_30: Optional[str] = None
    anti_hbc_30: Optional[str] = None
    hepc_30: Optional[str] = None

    data_exame_90: Optional[str] = None
    hiv_90: Optional[str] = None
    hbsag_90: Optional[str] = None
    anti_hbc_90: Optional[str] = None
    hepc_90: Optional[str] = None

    data_exame_180: Optional[str] = None
    hiv_180: Optional[str] = None
    hbsag_180: Optional[str] = None
    anti_hbc_180: Optional[str] = None
    hepc_180: Optional[str] = None

    tempo_tarv_dias: Optional[str] = None
    suspende_uso_tarv: Optional[str] = None
    novo_esquema_adotado: Optional[str] = None
    intolerancia: Optional[str] = None
    exames_momento_acidente_ast: Optional[int] = None
    exames_momento_acidente_alt: Optional[int] = None
    exames_momento_acidente_u: Optional[int] = None
    exames_momento_acidente_cr: Optional[int] = None
    exames_momento_acidente_hmg: Optional[int] = None
    exames_momento_acidente_alteracao: Optional[str] = None
    exames_apos_tarv_ast: Optional[int] = None
    exames_apos_tarv_alt: Optional[int] = None
    exames_apos_tarv_u: Optional[int] = None
    exames_apos_tarv_cr: Optional[int] = None
    exames_apos_tarv_hmg: Optional[int] = None
    exames_apos_tarv_alteracoes: Optional[str] = None

    parecer_acidente: Optional[str] = None
    profissional_atendimento: Optional[str] = None
    cat: Optional[str] = None
    primeira_convocacao: Optional[str] = None
    segunda_convocacao: Optional[str] = None
    terceira_convocacao: Optional[str] = None

    outras_observacoes: Optional[str] = None

    caso_fonte_data_exame: Optional[str] = None
    caso_fonte_hiv_tr: Optional[str] = None
    caso_fonte_hiv: Optional[str] = None
    caso_fonte_hbsag: Optional[str] = None
    caso_fonte_anti_hbc: Optional[str] = None
    caso_fonte_hepc: Optional[str] = None
    esquema_tarv_outro: Optional[str] = None
    vacinas_indicadas: Optional[str] = None
    email_pas: Optional[str] = None


class UpdateFichaInputSchema(CreateFichaInputSchema):
    patient_id: Optional[int] = None
    data_hora_notificacao: Optional[str] = None
    status: Optional[str] = None
    is_acidente_externo_unicamp: Optional[int] = None


class DashboardDataSchema(BaseModel):
    atendimentos_dia: int
    pendentes_coleta_backlog: int
    hiv_positivos_dia: int
    hep_b_positivos_dia: int
    hep_c_positivos_dia: int


class NotificationSchema(ORMBaseSchema):
    id: int
    patient_id: int
    ficha_id: int
    mensagem: str
    is_lida: int
    created_at: str
    updated_at: str


class PacienteContatoSchema(BaseModel):
    ficha_id: str
    patient_id: int
    nome_civil: str
    nome_mae: str
    data_nascimento: str
    ddd: Optional[str] = None
    telefone_celular: Optional[str] = None
    data_hora_notificacao: str
    dias_janela: str
