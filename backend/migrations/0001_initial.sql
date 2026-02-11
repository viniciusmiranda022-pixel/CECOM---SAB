-- Migração inicial SQLite

CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id TEXT NOT NULL UNIQUE,
  nome_civil TEXT NOT NULL,
  nome_social TEXT,
  data_nascimento DATE NOT NULL,
  sexo_nascimento TEXT NOT NULL,
  identidade_genero TEXT NOT NULL,
  escolaridade TEXT NOT NULL,
  raca_cor TEXT NOT NULL,
  is_gestante TEXT NOT NULL,
  nome_mae TEXT NOT NULL,
  cep TEXT NOT NULL,
  logradouro TEXT NOT NULL,
  bairro TEXT NOT NULL,
  cidade TEXT NOT NULL,
  numero TEXT,
  complemento TEXT,
  distrito TEXT,
  ddd TEXT,
  telefone_celular TEXT,
  telefone_residencial TEXT,
  ramal TEXT,
  ocupacao TEXT NOT NULL,
  ocupacao_outro TEXT,
  profissao TEXT,
  tempo_funcao TEXT,
  contrato_trabalho TEXT NOT NULL,
  email TEXT,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_patients_patient_id ON patients(patient_id);
CREATE INDEX idx_patients_user_id ON patients(user_id);
CREATE INDEX idx_patients_nome_civil ON patients(nome_civil);

CREATE TABLE fichas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ficha_id TEXT NOT NULL UNIQUE,
  patient_id INTEGER NOT NULL,
  data_hora_notificacao DATETIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'Em acompanhamento',
  is_acidente_externo_unicamp BOOLEAN NOT NULL DEFAULT 0,

  data_hora_acidente DATETIME,
  horas_trabalhadas TEXT,
  instituicao TEXT,
  instituicao_outro TEXT,
  primeiro_atendimento TEXT,
  local_acidente TEXT,
  local_acidente_outro TEXT,
  tipo_exposicao TEXT,
  tipo_exposicao_outro TEXT,
  circunstancia_acidente TEXT,
  agente_causador TEXT,
  material_organico TEXT,
  uso_epi_adequado TEXT,
  epi_luvas BOOLEAN,
  epi_oculos BOOLEAN,
  epi_mascara BOOLEAN,
  epi_avental BOOLEAN,
  epi_protecao BOOLEAN,
  epi_bota BOOLEAN,
  descricao_ocorrencia TEXT,

  caso_fonte_conhecida TEXT,
  nome_caso_fonte TEXT,
  hc_pm TEXT,
  janela_imunologica TEXT,

  vacina_hepatite_b TEXT,
  vacina_dt TEXT,
  vacina_varicela TEXT,
  data_anti_hbs DATE,
  resultado_anti_hbs TEXT,
  titulacao TEXT,

  inicio_tarv DATE,
  inicio_tarv_apos_acidente TEXT,
  esquema_tarv TEXT,

  data_exame_0 DATE,
  hiv_0 TEXT,
  hbsag_0 TEXT,
  anti_hbc_0 TEXT,
  hepc_0 TEXT,
  vhc_pcr_0 TEXT,
  data_vhc_pcr_0 DATE,

  data_exame_30 DATE,
  hiv_30 TEXT,
  hbsag_30 TEXT,
  anti_hbc_30 TEXT,
  hepc_30 TEXT,

  data_exame_90 DATE,
  hiv_90 TEXT,
  hbsag_90 TEXT,
  anti_hbc_90 TEXT,
  hepc_90 TEXT,

  data_exame_180 DATE,
  hiv_180 TEXT,
  hbsag_180 TEXT,
  anti_hbc_180 TEXT,
  hepc_180 TEXT,

  tempo_tarv_dias TEXT,
  suspende_uso_tarv TEXT,
  novo_esquema_adotado TEXT,
  intolerancia TEXT,
  exames_momento_acidente_ast BOOLEAN,
  exames_momento_acidente_alt BOOLEAN,
  exames_momento_acidente_u BOOLEAN,
  exames_momento_acidente_cr BOOLEAN,
  exames_momento_acidente_hmg BOOLEAN,
  exames_momento_acidente_alteracao TEXT,
  exames_apos_tarv_ast BOOLEAN,
  exames_apos_tarv_alt BOOLEAN,
  exames_apos_tarv_u BOOLEAN,
  exames_apos_tarv_cr BOOLEAN,
  exames_apos_tarv_hmg BOOLEAN,
  exames_apos_tarv_alteracoes TEXT,

  parecer_acidente TEXT,
  profissional_atendimento TEXT,
  cat TEXT,
  primeira_convocacao TEXT,
  segunda_convocacao TEXT,
  terceira_convocacao TEXT,

  outras_observacoes TEXT,

  caso_fonte_data_exame TEXT,
  caso_fonte_hiv_tr TEXT,
  caso_fonte_hiv TEXT,
  caso_fonte_hbsag TEXT,
  caso_fonte_anti_hbc TEXT,
  caso_fonte_hepc TEXT,
  esquema_tarv_outro TEXT,
  vacinas_indicadas TEXT,
  email_pas TEXT,

  user_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (patient_id) REFERENCES patients (id)
);

CREATE INDEX idx_fichas_ficha_id ON fichas(ficha_id);
CREATE INDEX idx_fichas_patient_id ON fichas(patient_id);
CREATE INDEX idx_fichas_status ON fichas(status);
CREATE INDEX idx_fichas_user_id ON fichas(user_id);
CREATE INDEX idx_fichas_data_hora_notificacao ON fichas(data_hora_notificacao);
CREATE INDEX idx_fichas_is_acidente_externo ON fichas(is_acidente_externo_unicamp);

CREATE TABLE smtp_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  servidor_smtp TEXT NOT NULL,
  porta INTEGER NOT NULL,
  usuario TEXT NOT NULL,
  senha TEXT NOT NULL,
  uso_tls_ssl BOOLEAN NOT NULL DEFAULT 1,
  email_remetente TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  ficha_id INTEGER NOT NULL,
  mensagem TEXT NOT NULL,
  is_lida BOOLEAN NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients (id),
  FOREIGN KEY (ficha_id) REFERENCES fichas (id)
);

CREATE INDEX idx_notifications_patient_id ON notifications(patient_id);
CREATE INDEX idx_notifications_ficha_id ON notifications(ficha_id);
CREATE INDEX idx_notifications_is_lida ON notifications(is_lida);
