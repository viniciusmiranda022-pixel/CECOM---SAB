import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  CreatePatientInputSchema,
  CreateFichaInputSchema,
  UpdateFichaInputSchema,
} from "@/shared/types";
import { format } from "date-fns";

const app = new Hono<{ Bindings: Env }>();

app.use("/*", cors());

// Helper function to generate next patient ID
async function generateNextPatientId(db: D1Database): Promise<string> {
  const result = await db
    .prepare("SELECT patient_id FROM patients ORDER BY id DESC LIMIT 1")
    .first();

  if (!result) {
    return "0001";
  }

  const lastId = parseInt(result.patient_id as string, 10);
  const nextId = lastId + 1;
  return nextId.toString().padStart(4, "0");
}

// Helper function to generate ficha ID
function generateFichaId(): string {
  const now = new Date();
  const day = now.getDate().toString().padStart(2, "0");
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const year = now.getFullYear().toString();
  const hour = now.getHours().toString().padStart(2, "0");
  const minute = now.getMinutes().toString().padStart(2, "0");
  return `${day}${month}${year}${hour}${minute}`;
}

// Helper function to check if ficha should get automatic "Alta do Acompanhamento"
function shouldGetAlta(data: any): boolean {
  // All initial exams from professional and source must be negative
  const professionalNegative = 
    data.hiv_0 === "Não Reagente" &&
    data.hbsag_0 === "Não Reagente" &&
    data.hepc_0 === "Não Reagente";

  const sourceNegative =
    data.caso_fonte_hiv === "Não Reagente" &&
    data.caso_fonte_hbsag === "Não Reagente" &&
    data.caso_fonte_hepc === "Não Reagente";

  return professionalNegative && sourceNegative;
}

// Patients endpoints
app.get("/api/patients", async (c) => {
  const search = c.req.query("search");

  let query = "SELECT * FROM patients";
  const params: string[] = [];

  if (search) {
    const normalizedSearch = search
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    
    query += ` WHERE 
      REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
        REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
          LOWER(nome_civil), 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'),
          'â', 'a'), 'ê', 'e'), 'î', 'i'), 'ô', 'o'), 'û', 'u') 
      LIKE ?`;
    params.push(`%${normalizedSearch.toLowerCase()}%`);
  }

  query += " ORDER BY created_at DESC";

  const { results } = await c.env.DB.prepare(query)
    .bind(...params)
    .all();

  return c.json(results);
});

app.get("/api/patients/:id", async (c) => {
  const id = c.req.param("id");

  const patient = await c.env.DB.prepare(
    `SELECT id, patient_id, nome_civil, nome_social, data_nascimento, sexo_nascimento,
     identidade_genero, escolaridade, raca_cor, is_gestante, nome_mae, cep, logradouro,
     bairro, cidade, numero, complemento, distrito, ddd, telefone_celular,
     telefone_residencial, ramal, ocupacao, ocupacao_outro, profissao, tempo_funcao,
     contrato_trabalho, email, created_at, updated_at FROM patients WHERE id = ?`
  )
    .bind(id)
    .first();

  if (!patient) {
    return c.json({ error: "Patient not found" }, 404);
  }

  return c.json(patient);
});

app.post("/api/patients", async (c) => {
  const body = await c.req.json();

  const validatedData = CreatePatientInputSchema.parse(body);
  const patientId = await generateNextPatientId(c.env.DB);

  let ddd = validatedData.ddd || null;
  let telefone_celular = validatedData.telefone_celular;
  let telefone_residencial = validatedData.telefone_residencial;

  if (telefone_celular) {
    const celularMatch = telefone_celular.match(/^\(?(\d{2})\)?/);
    if (celularMatch && !ddd) {
      ddd = celularMatch[1];
    }
    telefone_celular = telefone_celular.replace(/^\(?(\d{2})\)?\s*/, '');
  }

  if (telefone_residencial && !ddd) {
    const residencialMatch = telefone_residencial.match(/^\(?(\d{2})\)?/);
    if (residencialMatch) {
      ddd = residencialMatch[1];
    }
  }
  if (telefone_residencial) {
    telefone_residencial = telefone_residencial.replace(/^\(?(\d{2})\)?\s*/, '');
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO patients (
      patient_id, nome_civil, nome_social, data_nascimento, sexo_nascimento,
      identidade_genero, escolaridade, raca_cor, is_gestante, nome_mae,
      cep, logradouro, bairro, cidade, numero, complemento, distrito,
      ddd, telefone_celular, telefone_residencial, ramal, ocupacao,
      ocupacao_outro, profissao, tempo_funcao, contrato_trabalho, email, user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      patientId,
      validatedData.nome_civil,
      validatedData.nome_social,
      validatedData.data_nascimento,
      validatedData.sexo_nascimento,
      validatedData.identidade_genero,
      validatedData.escolaridade,
      validatedData.raca_cor,
      validatedData.is_gestante,
      validatedData.nome_mae,
      validatedData.cep,
      validatedData.logradouro,
      validatedData.bairro,
      validatedData.cidade,
      validatedData.numero,
      validatedData.complemento,
      validatedData.distrito,
      ddd,
      telefone_celular,
      telefone_residencial,
      validatedData.ramal,
      validatedData.ocupacao,
      validatedData.ocupacao_outro,
      validatedData.profissao,
      validatedData.tempo_funcao,
      validatedData.contrato_trabalho,
      validatedData.email,
      "system"
    )
    .run();

  const newPatient = await c.env.DB.prepare(
    "SELECT * FROM patients WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(newPatient, 201);
});

app.put("/api/patients/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  const patient = await c.env.DB.prepare(
    "SELECT * FROM patients WHERE id = ?"
  )
    .bind(id)
    .first();

  if (!patient) {
    return c.json({ error: "Patient not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  Object.entries(body).forEach(([key, value]) => {
    if (value !== undefined && key !== 'id' && key !== 'patient_id' && key !== 'user_id' && key !== 'created_at' && key !== 'updated_at') {
      updates.push(`${key} = ?`);
      values.push(value);
    }
  });

  if (updates.length === 0) {
    return c.json(patient);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);

  await c.env.DB.prepare(
    `UPDATE patients SET ${updates.join(", ")} WHERE id = ?`
  )
    .bind(...values)
    .run();

  const updatedPatient = await c.env.DB.prepare(
    "SELECT * FROM patients WHERE id = ?"
  )
    .bind(id)
    .first();

  return c.json(updatedPatient);
});

// Fichas endpoints
app.get("/api/patients/:patientId/fichas", async (c) => {
  const patientId = c.req.param("patientId");

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM fichas WHERE patient_id = ? ORDER BY created_at DESC"
  )
    .bind(patientId)
    .all();

  return c.json(results);
});

app.get("/api/fichas/:id", async (c) => {
  const id = c.req.param("id");

  const ficha = await c.env.DB.prepare(
    `SELECT * FROM fichas WHERE id = ?`
  )
    .bind(id)
    .first();

  if (!ficha) {
    return c.json({ error: "Ficha not found" }, 404);
  }

  return c.json(ficha);
});

app.post("/api/patients/:patientId/fichas", async (c) => {
  const patientId = c.req.param("patientId");
  const body = await c.req.json();

  const validatedData = CreateFichaInputSchema.parse(body);
  const fichaId = generateFichaId();

  // Check if should get automatic "Alta do Acompanhamento"
  let status = validatedData.status || "Em acompanhamento";
  if (shouldGetAlta(validatedData)) {
    status = "Alta do Acompanhamento";
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO fichas (
      ficha_id, patient_id, data_hora_notificacao, status, is_acidente_externo_unicamp,
      data_hora_acidente, horas_trabalhadas, instituicao, instituicao_outro,
      primeiro_atendimento, local_acidente, local_acidente_outro, tipo_exposicao,
      tipo_exposicao_outro, circunstancia_acidente, agente_causador, material_organico,
      uso_epi_adequado, epi_luvas, epi_oculos, epi_mascara, epi_avental,
      epi_protecao, epi_bota, descricao_ocorrencia, caso_fonte_conhecida,
      nome_caso_fonte, hc_pm, janela_imunologica, caso_fonte_data_exame,
      caso_fonte_hiv_tr, caso_fonte_hiv, caso_fonte_hbsag, caso_fonte_anti_hbc,
      caso_fonte_hepc, vacina_hepatite_b, vacina_dt, vacina_varicela, data_anti_hbs,
      resultado_anti_hbs, titulacao, inicio_tarv, inicio_tarv_apos_acidente,
      esquema_tarv, esquema_tarv_outro, vacinas_indicadas, data_exame_0, hiv_0,
      hbsag_0, anti_hbc_0, hepc_0, vhc_pcr_0, data_vhc_pcr_0, data_exame_30,
      hiv_30, hbsag_30, anti_hbc_30, hepc_30, data_exame_90, hiv_90, hbsag_90,
      anti_hbc_90, hepc_90, data_exame_180, hiv_180, hbsag_180, anti_hbc_180,
      hepc_180, tempo_tarv_dias, suspende_uso_tarv, novo_esquema_adotado,
      intolerancia, exames_momento_acidente_ast, exames_momento_acidente_alt,
      exames_momento_acidente_u, exames_momento_acidente_cr, exames_momento_acidente_hmg,
      exames_momento_acidente_alteracao, exames_apos_tarv_ast, exames_apos_tarv_alt,
      exames_apos_tarv_u, exames_apos_tarv_cr, exames_apos_tarv_hmg,
      exames_apos_tarv_alteracoes, parecer_acidente, profissional_atendimento,
      cat, primeira_convocacao, segunda_convocacao, terceira_convocacao,
      email_pas, outras_observacoes, user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      fichaId,
      patientId,
      validatedData.data_hora_notificacao,
      status,
      validatedData.is_acidente_externo_unicamp,
      validatedData.data_hora_acidente,
      validatedData.horas_trabalhadas,
      validatedData.instituicao,
      validatedData.instituicao_outro,
      validatedData.primeiro_atendimento,
      validatedData.local_acidente,
      validatedData.local_acidente_outro,
      validatedData.tipo_exposicao,
      validatedData.tipo_exposicao_outro,
      validatedData.circunstancia_acidente,
      validatedData.agente_causador,
      validatedData.material_organico,
      validatedData.uso_epi_adequado,
      validatedData.epi_luvas,
      validatedData.epi_oculos,
      validatedData.epi_mascara,
      validatedData.epi_avental,
      validatedData.epi_protecao,
      validatedData.epi_bota,
      validatedData.descricao_ocorrencia,
      validatedData.caso_fonte_conhecida,
      validatedData.nome_caso_fonte,
      validatedData.hc_pm,
      validatedData.janela_imunologica,
      validatedData.caso_fonte_data_exame,
      validatedData.caso_fonte_hiv_tr,
      validatedData.caso_fonte_hiv,
      validatedData.caso_fonte_hbsag,
      validatedData.caso_fonte_anti_hbc,
      validatedData.caso_fonte_hepc,
      validatedData.vacina_hepatite_b,
      validatedData.vacina_dt,
      validatedData.vacina_varicela,
      validatedData.data_anti_hbs,
      validatedData.resultado_anti_hbs,
      validatedData.titulacao,
      validatedData.inicio_tarv,
      validatedData.inicio_tarv_apos_acidente,
      validatedData.esquema_tarv,
      validatedData.esquema_tarv_outro,
      validatedData.vacinas_indicadas,
      validatedData.data_exame_0,
      validatedData.hiv_0,
      validatedData.hbsag_0,
      validatedData.anti_hbc_0,
      validatedData.hepc_0,
      validatedData.vhc_pcr_0,
      validatedData.data_vhc_pcr_0,
      validatedData.data_exame_30,
      validatedData.hiv_30,
      validatedData.hbsag_30,
      validatedData.anti_hbc_30,
      validatedData.hepc_30,
      validatedData.data_exame_90,
      validatedData.hiv_90,
      validatedData.hbsag_90,
      validatedData.anti_hbc_90,
      validatedData.hepc_90,
      validatedData.data_exame_180,
      validatedData.hiv_180,
      validatedData.hbsag_180,
      validatedData.anti_hbc_180,
      validatedData.hepc_180,
      validatedData.tempo_tarv_dias,
      validatedData.suspende_uso_tarv,
      validatedData.novo_esquema_adotado,
      validatedData.intolerancia,
      validatedData.exames_momento_acidente_ast,
      validatedData.exames_momento_acidente_alt,
      validatedData.exames_momento_acidente_u,
      validatedData.exames_momento_acidente_cr,
      validatedData.exames_momento_acidente_hmg,
      validatedData.exames_momento_acidente_alteracao,
      validatedData.exames_apos_tarv_ast,
      validatedData.exames_apos_tarv_alt,
      validatedData.exames_apos_tarv_u,
      validatedData.exames_apos_tarv_cr,
      validatedData.exames_apos_tarv_hmg,
      validatedData.exames_apos_tarv_alteracoes,
      validatedData.parecer_acidente,
      validatedData.profissional_atendimento,
      validatedData.cat,
      validatedData.primeira_convocacao,
      validatedData.segunda_convocacao,
      validatedData.terceira_convocacao,
      validatedData.email_pas,
      validatedData.outras_observacoes,
      "system"
    )
    .run();

  const newFicha = await c.env.DB.prepare("SELECT * FROM fichas WHERE id = ?")
    .bind(result.meta.last_row_id)
    .first();

  return c.json(newFicha, 201);
});

app.put("/api/fichas/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  const validatedData = UpdateFichaInputSchema.parse(body);

  const ficha = await c.env.DB.prepare(
    "SELECT * FROM fichas WHERE id = ?"
  )
    .bind(id)
    .first();

  if (!ficha) {
    return c.json({ error: "Ficha not found" }, 404);
  }

  // Merge existing data with updates to check for Alta
  const mergedData = { ...ficha, ...validatedData };
  
  // Check if should get automatic "Alta do Acompanhamento"
  if (shouldGetAlta(mergedData) && validatedData.status !== "Abandono") {
    validatedData.status = "Alta do Acompanhamento";
  }

  const updates: string[] = [];
  const values: any[] = [];

  Object.entries(validatedData).forEach(([key, value]) => {
    if (value !== undefined) {
      updates.push(`${key} = ?`);
      values.push(value);
    }
  });

  if (updates.length === 0) {
    return c.json(ficha);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);

  await c.env.DB.prepare(
    `UPDATE fichas SET ${updates.join(", ")} WHERE id = ?`
  )
    .bind(...values)
    .run();

  const updatedFicha = await c.env.DB.prepare(
    "SELECT * FROM fichas WHERE id = ?"
  )
    .bind(id)
    .first();

  return c.json(updatedFicha);
});

// Dashboard endpoint - simplified with dynamic calculations
app.get("/api/dashboard", async (c) => {
  const today = format(new Date(), "yyyy-MM-dd");

  // Atendimentos do dia (unchanged - already a real-time filter)
  const atendimentosDia = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM fichas 
     WHERE DATE(data_hora_notificacao) = ? 
     AND is_acidente_externo_unicamp = 0`
  )
    .bind(today)
    .first();

  // Pendentes de coleta - calculate dynamically based on time windows
  const pendentesColeta = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM fichas 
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
     )`
  )
    .first();

  // HIV reagente - ALL TIME, not just today
  const hivPositivos = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM fichas 
     WHERE hiv_0 = 'Reagente' 
     AND is_acidente_externo_unicamp = 0`
  )
    .first();

  // Hepatite B reagente - ALL TIME
  const hepBPositivos = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM fichas 
     WHERE hbsag_0 = 'Reagente' 
     AND is_acidente_externo_unicamp = 0`
  )
    .first();

  // Hepatite C reagente - ALL TIME
  const hepCPositivos = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM fichas 
     WHERE hepc_0 = 'Reagente' 
     AND is_acidente_externo_unicamp = 0`
  )
    .first();

  return c.json({
    atendimentos_dia: atendimentosDia?.count || 0,
    pendentes_coleta_backlog: pendentesColeta?.count || 0,
    hiv_positivos_dia: hivPositivos?.count || 0,
    hep_b_positivos_dia: hepBPositivos?.count || 0,
    hep_c_positivos_dia: hepCPositivos?.count || 0,
  });
});

// Notifications endpoint (kept for backward compatibility, but won't auto-generate)
app.get("/api/notifications", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM notifications WHERE is_lida = 0 ORDER BY created_at DESC LIMIT 50"
  ).all();

  return c.json(results);
});

app.put("/api/notifications/:id/mark-read", async (c) => {
  const id = c.req.param("id");

  await c.env.DB.prepare("UPDATE notifications SET is_lida = 1 WHERE id = ?")
    .bind(id)
    .run();

  return c.json({ success: true });
});

// Reports endpoint
app.get("/api/relatorios", async (c) => {
  const data_inicio = c.req.query("data_inicio");
  const data_fim = c.req.query("data_fim");
  const hiv_positivo = c.req.query("hiv_positivo") === "true";
  const hep_b_positivo = c.req.query("hep_b_positivo") === "true";
  const hep_c_positivo = c.req.query("hep_c_positivo") === "true";
  const hiv_caso_fonte_positivo = c.req.query("hiv_caso_fonte_positivo") === "true";
  const hep_b_caso_fonte_positivo = c.req.query("hep_b_caso_fonte_positivo") === "true";
  const hep_c_caso_fonte_positivo = c.req.query("hep_c_caso_fonte_positivo") === "true";
  const hiv_tr_caso_fonte_positivo = c.req.query("hiv_tr_caso_fonte_positivo") === "true";
  const status = c.req.query("status");
  const acidente_externo = c.req.query("acidente_externo") || "nao";

  let query = `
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
  `;

  const params: any[] = [data_inicio, data_fim];

  if (acidente_externo === "sim") {
    query += " AND f.is_acidente_externo_unicamp = 1";
  } else if (acidente_externo === "nao") {
    query += " AND f.is_acidente_externo_unicamp = 0";
  }

  if (status) {
    query += " AND f.status = ?";
    params.push(status);
  }

  if (hiv_positivo) {
    query += " AND f.hiv_0 = 'Reagente'";
  }

  if (hep_b_positivo) {
    query += " AND f.hbsag_0 = 'Reagente'";
  }

  if (hep_c_positivo) {
    query += " AND f.hepc_0 = 'Reagente'";
  }

  if (hiv_tr_caso_fonte_positivo) {
    query += " AND f.caso_fonte_hiv_tr = 'Reagente'";
  }

  if (hiv_caso_fonte_positivo) {
    query += " AND f.caso_fonte_hiv = 'Reagente'";
  }

  if (hep_b_caso_fonte_positivo) {
    query += " AND f.caso_fonte_hbsag = 'Reagente'";
  }

  if (hep_c_caso_fonte_positivo) {
    query += " AND f.caso_fonte_hepc = 'Reagente'";
  }

  query += " ORDER BY f.data_hora_notificacao DESC";

  const { results } = await c.env.DB.prepare(query).bind(...params).all();

  return c.json(results);
});

// Pacientes para contato endpoint - dynamic calculation
app.get("/api/pacientes-contato/:dias", async (c) => {
  const dias = c.req.param("dias");
  
  let query = "";

  if (dias === "30") {
    query = `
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
    `;
  } else if (dias === "90") {
    query = `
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
    `;
  } else if (dias === "180") {
    query = `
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
    `;
  } else {
    return c.json({ error: "Invalid dias parameter" }, 400);
  }

  const { results } = await c.env.DB.prepare(query).all();

  return c.json(results);
});

export default app;
