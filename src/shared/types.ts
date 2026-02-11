import z from "zod";

// Patient Schema
export const PatientSchema = z.object({
  id: z.number(),
  patient_id: z.string(),
  nome_civil: z.string(),
  nome_social: z.string().nullable(),
  data_nascimento: z.string(),
  sexo_nascimento: z.string(),
  identidade_genero: z.string(),
  escolaridade: z.string(),
  raca_cor: z.string(),
  is_gestante: z.string(),
  nome_mae: z.string(),
  cep: z.string(),
  logradouro: z.string(),
  bairro: z.string(),
  cidade: z.string(),
  numero: z.string().nullable(),
  complemento: z.string().nullable(),
  distrito: z.string().nullable(),
  ddd: z.string().nullable(),
  telefone_celular: z.string().nullable(),
  telefone_residencial: z.string().nullable(),
  ramal: z.string().nullable(),
  ocupacao: z.string(),
  ocupacao_outro: z.string().nullable(),
  profissao: z.string().nullable(),
  tempo_funcao: z.string().nullable(),
  contrato_trabalho: z.string(),
  email: z.string().nullable(),
  user_id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Patient = z.infer<typeof PatientSchema>;

// Ficha Schema
export const FichaSchema = z.object({
  id: z.number(),
  ficha_id: z.string(),
  patient_id: z.number(),
  data_hora_notificacao: z.string(),
  status: z.string(),
  is_acidente_externo_unicamp: z.number(),
  
  data_hora_acidente: z.string().nullable(),
  horas_trabalhadas: z.string().nullable(),
  instituicao: z.string().nullable(),
  instituicao_outro: z.string().nullable(),
  primeiro_atendimento: z.string().nullable(),
  local_acidente: z.string().nullable(),
  local_acidente_outro: z.string().nullable(),
  tipo_exposicao: z.string().nullable(),
  tipo_exposicao_outro: z.string().nullable(),
  circunstancia_acidente: z.string().nullable(),
  agente_causador: z.string().nullable(),
  material_organico: z.string().nullable(),
  uso_epi_adequado: z.string().nullable(),
  epi_luvas: z.number().nullable(),
  epi_oculos: z.number().nullable(),
  epi_mascara: z.number().nullable(),
  epi_avental: z.number().nullable(),
  epi_protecao: z.number().nullable(),
  epi_bota: z.number().nullable(),
  descricao_ocorrencia: z.string().nullable(),
  
  caso_fonte_conhecida: z.string().nullable(),
  nome_caso_fonte: z.string().nullable(),
  hc_pm: z.string().nullable(),
  janela_imunologica: z.string().nullable(),
  
  vacina_hepatite_b: z.string().nullable(),
  vacina_dt: z.string().nullable(),
  vacina_varicela: z.string().nullable(),
  data_anti_hbs: z.string().nullable(),
  resultado_anti_hbs: z.string().nullable(),
  titulacao: z.string().nullable(),
  
  inicio_tarv: z.string().nullable(),
  inicio_tarv_apos_acidente: z.string().nullable(),
  esquema_tarv: z.string().nullable(),
  
  data_exame_0: z.string().nullable(),
  hiv_0: z.string().nullable(),
  hbsag_0: z.string().nullable(),
  anti_hbc_0: z.string().nullable(),
  hepc_0: z.string().nullable(),
  vhc_pcr_0: z.string().nullable(),
  data_vhc_pcr_0: z.string().nullable(),
  
  data_exame_30: z.string().nullable(),
  hiv_30: z.string().nullable(),
  hbsag_30: z.string().nullable(),
  anti_hbc_30: z.string().nullable(),
  hepc_30: z.string().nullable(),
  
  data_exame_90: z.string().nullable(),
  hiv_90: z.string().nullable(),
  hbsag_90: z.string().nullable(),
  anti_hbc_90: z.string().nullable(),
  hepc_90: z.string().nullable(),
  
  data_exame_180: z.string().nullable(),
  hiv_180: z.string().nullable(),
  hbsag_180: z.string().nullable(),
  anti_hbc_180: z.string().nullable(),
  hepc_180: z.string().nullable(),
  
  tempo_tarv_dias: z.string().nullable(),
  suspende_uso_tarv: z.string().nullable(),
  novo_esquema_adotado: z.string().nullable(),
  intolerancia: z.string().nullable(),
  exames_momento_acidente_ast: z.number().nullable(),
  exames_momento_acidente_alt: z.number().nullable(),
  exames_momento_acidente_u: z.number().nullable(),
  exames_momento_acidente_cr: z.number().nullable(),
  exames_momento_acidente_hmg: z.number().nullable(),
  exames_momento_acidente_alteracao: z.string().nullable(),
  exames_apos_tarv_ast: z.number().nullable(),
  exames_apos_tarv_alt: z.number().nullable(),
  exames_apos_tarv_u: z.number().nullable(),
  exames_apos_tarv_cr: z.number().nullable(),
  exames_apos_tarv_hmg: z.number().nullable(),
  exames_apos_tarv_alteracoes: z.string().nullable(),
  
  parecer_acidente: z.string().nullable(),
  profissional_atendimento: z.string().nullable(),
  cat: z.string().nullable(),
  primeira_convocacao: z.string().nullable(),
  segunda_convocacao: z.string().nullable(),
  terceira_convocacao: z.string().nullable(),
  
  outras_observacoes: z.string().nullable(),
  
  caso_fonte_data_exame: z.string().nullable(),
  caso_fonte_hiv_tr: z.string().nullable(),
  caso_fonte_hiv: z.string().nullable(),
  caso_fonte_hbsag: z.string().nullable(),
  caso_fonte_anti_hbc: z.string().nullable(),
  caso_fonte_hepc: z.string().nullable(),
  esquema_tarv_outro: z.string().nullable(),
  vacinas_indicadas: z.string().nullable(),
  email_pas: z.string().nullable(),
  
  user_id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Ficha = z.infer<typeof FichaSchema>;

// Create Patient Input
export const CreatePatientInputSchema = PatientSchema.omit({
  id: true,
  patient_id: true,
  user_id: true,
  created_at: true,
  updated_at: true,
}).extend({
  ddd: z.string().nullable().optional(),
  telefone_celular: z.string().nullable().optional(),
  telefone_residencial: z.string().nullable().optional(),
});

export type CreatePatientInput = z.infer<typeof CreatePatientInputSchema>;

// Create Ficha Input
export const CreateFichaInputSchema = FichaSchema.omit({
  id: true,
  ficha_id: true,
  user_id: true,
  created_at: true,
  updated_at: true,
});

export type CreateFichaInput = z.infer<typeof CreateFichaInputSchema>;

// Update Ficha Input
export const UpdateFichaInputSchema = FichaSchema.partial().omit({
  id: true,
  ficha_id: true,
  patient_id: true,
  user_id: true,
  created_at: true,
  updated_at: true,
});

export type UpdateFichaInput = z.infer<typeof UpdateFichaInputSchema>;

// Dashboard data
export const DashboardDataSchema = z.object({
  atendimentos_dia: z.number(),
  pendentes_coleta_backlog: z.number(),
  hiv_positivos_dia: z.number(),
  hep_b_positivos_dia: z.number(),
  hep_c_positivos_dia: z.number(),
});

export type DashboardData = z.infer<typeof DashboardDataSchema>;

// Notification
export const NotificationSchema = z.object({
  id: z.number(),
  patient_id: z.number(),
  ficha_id: z.number(),
  mensagem: z.string(),
  is_lida: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Notification = z.infer<typeof NotificationSchema>;

// Paciente para Contato
export const PacienteContatoSchema = z.object({
  ficha_id: z.string(),
  patient_id: z.number(),
  nome_civil: z.string(),
  nome_mae: z.string(),
  data_nascimento: z.string(),
  ddd: z.string().nullable(),
  telefone_celular: z.string().nullable(),
  data_hora_notificacao: z.string(),
  dias_janela: z.string(),
});

export type PacienteContato = z.infer<typeof PacienteContatoSchema>;
