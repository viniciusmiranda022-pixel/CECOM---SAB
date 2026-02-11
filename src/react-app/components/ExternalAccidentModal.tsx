import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { differenceInHours, format as formatDate } from "date-fns";

interface ExternalAccidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  onSuccess: (fichaId: number) => void;
}

export default function ExternalAccidentModal({
  isOpen,
  onClose,
  patientId,
  onSuccess,
}: ExternalAccidentModalProps) {
  const [loading, setLoading] = useState(false);

  const getBrasiliaTime = () => {
    const now = new Date();
    const brasiliaOffset = -3 * 60;
    const localOffset = now.getTimezoneOffset();
    const brasiliaTime = new Date(now.getTime() + (brasiliaOffset - localOffset) * 60 * 1000);
    return brasiliaTime.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    data_hora_notificacao: getBrasiliaTime(),
    status: "Em acompanhamento",
    is_acidente_externo_unicamp: 1,
    
    data_hora_acidente: "",
    horas_trabalhadas: "",
    instituicao: "",
    instituicao_outro: "",
    primeiro_atendimento: "",
    local_acidente: "",
    local_acidente_outro: "",
    tipo_exposicao: "",
    tipo_exposicao_outro: "",
    circunstancia_acidente: "",
    agente_causador: "",
    material_organico: "",
    uso_epi_adequado: "",
    epi_luvas: 0,
    epi_oculos: 0,
    epi_mascara: 0,
    epi_avental: 0,
    epi_protecao: 0,
    epi_bota: 0,
    descricao_ocorrencia: "",
    
    caso_fonte_conhecida: "",
    nome_caso_fonte: "",
    hc_pm: "",
    janela_imunologica: "",
    caso_fonte_data_exame: "",
    caso_fonte_hiv_tr: "",
    caso_fonte_hiv: "",
    caso_fonte_hbsag: "",
    caso_fonte_anti_hbc: "",
    caso_fonte_hepc: "",
    
    vacina_hepatite_b: "",
    vacina_dt: "",
    vacina_varicela: "",
    data_anti_hbs: "",
    resultado_anti_hbs: "",
    titulacao: "",
    
    inicio_tarv: "",
    inicio_tarv_apos_acidente: "",
    esquema_tarv: "",
    esquema_tarv_outro: "",
    vacinas_indicadas: "",
    
    data_exame_0: "",
    hiv_0: "",
    hbsag_0: "",
    anti_hbc_0: "",
    hepc_0: "",
    vhc_pcr_0: "",
    data_vhc_pcr_0: "",
    
    data_exame_30: "",
    hiv_30: "",
    hbsag_30: "",
    anti_hbc_30: "",
    hepc_30: "",
    
    data_exame_90: "",
    hiv_90: "",
    hbsag_90: "",
    anti_hbc_90: "",
    hepc_90: "",
    
    data_exame_180: "",
    hiv_180: "",
    hbsag_180: "",
    anti_hbc_180: "",
    hepc_180: "",
    
    exames_momento_acidente_ast: 0,
    exames_momento_acidente_alt: 0,
    exames_momento_acidente_u: 0,
    exames_momento_acidente_cr: 0,
    exames_momento_acidente_hmg: 0,
    exames_momento_acidente_alteracao: "",
    
    exames_apos_tarv_ast: 0,
    exames_apos_tarv_alt: 0,
    exames_apos_tarv_u: 0,
    exames_apos_tarv_cr: 0,
    exames_apos_tarv_hmg: 0,
    exames_apos_tarv_alteracoes: "",
    
    tempo_tarv_dias: "",
    suspende_uso_tarv: "",
    novo_esquema_adotado: "",
    intolerancia: "",
    
    parecer_acidente: "",
    profissional_atendimento: "",
    cat: "",
    primeira_convocacao: "",
    segunda_convocacao: "",
    terceira_convocacao: "",
    email_pas: "",
    
    outras_observacoes: "",
  });

  useEffect(() => {
    if (formData.data_hora_notificacao) {
      const baseDate = new Date(formData.data_hora_notificacao);
      const date30 = new Date(baseDate);
      date30.setDate(date30.getDate() + 30);
      const date90 = new Date(baseDate);
      date90.setDate(date90.getDate() + 90);
      const date180 = new Date(baseDate);
      date180.setDate(date180.getDate() + 180);
      
      setFormData(prev => ({
        ...prev,
        primeira_convocacao: formatDate(date30, "yyyy-MM-dd"),
        segunda_convocacao: formatDate(date90, "yyyy-MM-dd"),
        terceira_convocacao: formatDate(date180, "yyyy-MM-dd"),
      }));
    }
  }, [formData.data_hora_notificacao]);

  useEffect(() => {
    if (formData.data_hora_acidente && formData.inicio_tarv) {
      const accidentDate = new Date(formData.data_hora_acidente);
      const tarvDate = new Date(formData.inicio_tarv);
      const hours = differenceInHours(tarvDate, accidentDate);
      const hoursStr = hours.toString().padStart(2, "0");
      setFormData(prev => ({
        ...prev,
        inicio_tarv_apos_acidente: `${hoursStr}:00:00`,
      }));
    }
  }, [formData.data_hora_acidente, formData.inicio_tarv]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked ? 1 : 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelect = (name: string, value: string) => {
    const current = formData[name as keyof typeof formData] as string;
    const values = current ? current.split(",") : [];
    const index = values.indexOf(value);
    
    if (index > -1) {
      values.splice(index, 1);
    } else {
      values.push(value);
    }
    
    setFormData(prev => ({ ...prev, [name]: values.join(",") }));
  };

  const validateRequiredFields = () => {
    if (!formData.data_hora_notificacao) return false;
    if (!formData.caso_fonte_conhecida) return false;
    if (!formData.janela_imunologica) return false;
    
    if (formData.instituicao === "Outro" && !formData.instituicao_outro) return false;
    if (formData.local_acidente === "Outro" && !formData.local_acidente_outro) return false;
    if (formData.tipo_exposicao === "Outro" && !formData.tipo_exposicao_outro) return false;
    if (formData.esquema_tarv === "Outro" && !formData.esquema_tarv_outro) return false;
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateRequiredFields()) {
      alert("Por favor, preencha todos os campos obrigatórios antes de salvar.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/patients/${patientId}/fichas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          patient_id: parseInt(patientId),
        }),
      });

      const ficha = await response.json();
      onSuccess(ficha.id);
    } catch (error) {
      console.error("Error creating ficha:", error);
      alert("Erro ao criar ficha");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600">
          <h2 className="text-2xl font-bold text-white">Acidente Externo</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Dados Gerais */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Dados Gerais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data e Hora da Notificação *
                </label>
                <input
                  type="datetime-local"
                  name="data_hora_notificacao"
                  value={formData.data_hora_notificacao}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Em acompanhamento">Em acompanhamento</option>
                  <option value="Pendente de Coleta">Pendente de Coleta</option>
                  <option value="Pendente resultado de exame">Pendente resultado de exame</option>
                  <option value="Abandono">Abandono</option>
                  <option value="Alta do Acompanhamento">Alta do Acompanhamento</option>
                </select>
              </div>
            </div>
          </section>

          {/* Dados do Acidente */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Dados do Acidente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data e Hora do Acidente</label>
                <input type="datetime-local" name="data_hora_acidente" value={formData.data_hora_acidente} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Horas Trabalhadas</label>
                <input type="text" name="horas_trabalhadas" value={formData.horas_trabalhadas} onChange={handleChange} placeholder="HH:MM:SS" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instituição</label>
                <select name="instituicao" value={formData.instituicao} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Caism">Caism</option>
                  <option value="Cecom">Cecom</option>
                  <option value="HC">HC</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              {formData.instituicao === "Outro" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Se outra, qual? *</label>
                  <input type="text" name="instituicao_outro" value={formData.instituicao_outro} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">1º Atendimento</label>
                <select name="primeiro_atendimento" value={formData.primeiro_atendimento} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Caism">Caism</option>
                  <option value="Cecom">Cecom</option>
                  <option value="HC">HC</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Local do Acidente</label>
                <select name="local_acidente" value={formData.local_acidente} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Enf gastro">Enf gastro</option>
                  <option value="UTI">UTI</option>
                  <option value="UER">UER</option>
                  <option value="Centro Obstétrico">Centro Obstétrico</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              {formData.local_acidente === "Outro" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Se outro, qual? *</label>
                  <input type="text" name="local_acidente_outro" value={formData.local_acidente_outro} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Exposição</label>
                <select name="tipo_exposicao" value={formData.tipo_exposicao} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Percutânea">Percutânea</option>
                  <option value="Mucosa Ocular">Mucosa Ocular</option>
                  <option value="Mucosa Ocular e Nasal">Mucosa Ocular e Nasal</option>
                  <option value="Mucosa Ocular, Nasal, Oral">Mucosa Ocular, Nasal, Oral</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              {formData.tipo_exposicao === "Outro" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Se outro, qual? *</label>
                  <input type="text" name="tipo_exposicao_outro" value={formData.tipo_exposicao_outro} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Circunstância do Acidente</label>
                <select name="circunstancia_acidente" value={formData.circunstancia_acidente} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="procedimento cirúrgico">Procedimento cirúrgico</option>
                  <option value="sutura">Sutura</option>
                  <option value="procedimento em laboratório de anatomia patológica">Procedimento em laboratório de anatomia patológica</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Agente Causador</label>
                <select name="agente_causador" value={formData.agente_causador} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="lâmina de bisturi">Lâmina de bisturi</option>
                  <option value="agulha 30x7">Agulha 30x7</option>
                  <option value="agulha de sutura/sem luz">Agulha de sutura/sem luz</option>
                  <option value="nalhava">Nalhava</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Material Orgânico</label>
                <select name="material_organico" value={formData.material_organico} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="sangue">Sangue</option>
                  <option value="urina">Urina</option>
                  <option value="sêmen">Sêmen</option>
                  <option value="secreção pleural">Secreção pleural</option>
                  <option value="bx formalizada/parafina/congelada">Bx formalizada/parafina/congelada</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Uso de EPI adequado?</label>
                <select name="uso_epi_adequado" value={formData.uso_epi_adequado} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="sim">Sim</option>
                  <option value="não">Não</option>
                </select>
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">EPIs Utilizados</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {["luvas", "oculos", "mascara", "avental", "protecao", "bota"].map((epi) => (
                  <label key={epi} className="flex items-center space-x-2">
                    <input type="checkbox" name={`epi_${epi}`} checked={formData[`epi_${epi}` as keyof typeof formData] === 1} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-700 capitalize">{epi === "oculos" ? "Óculos" : epi === "protecao" ? "Proteção" : epi}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição da Ocorrência</label>
              <textarea name="descricao_ocorrencia" value={formData.descricao_ocorrencia} onChange={handleChange} rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
          </section>

          {/* Caso-fonte */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Dados do Caso-fonte</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caso-fonte Conhecida? *</label>
                <select name="caso_fonte_conhecida" value={formData.caso_fonte_conhecida} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="sim">Sim</option>
                  <option value="não">Não</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Caso-fonte</label>
                <input type="text" name="nome_caso_fonte" value={formData.nome_caso_fonte} onChange={handleChange} disabled={formData.caso_fonte_conhecida !== "sim"} className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${formData.caso_fonte_conhecida !== "sim" ? "bg-gray-100 opacity-50" : ""}`} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HC/PM</label>
                <input type="text" name="hc_pm" value={formData.hc_pm} onChange={handleChange} disabled={formData.caso_fonte_conhecida !== "sim"} className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${formData.caso_fonte_conhecida !== "sim" ? "bg-gray-100 opacity-50" : ""}`} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Janela Imunológica? *</label>
                <select name="janela_imunologica" value={formData.janela_imunologica} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </div>
            </div>

            <h4 className="text-md font-semibold text-gray-900 mt-6 mb-2">Exames do Caso-fonte</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Exame</label>
                <input type="date" name="caso_fonte_data_exame" value={formData.caso_fonte_data_exame} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HIV-TR</label>
                <select name="caso_fonte_hiv_tr" value={formData.caso_fonte_hiv_tr} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                  <option value="Não realizado">Não realizado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HIV</label>
                <select name="caso_fonte_hiv" value={formData.caso_fonte_hiv} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                  <option value="Não realizado">Não realizado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HbsAg</label>
                <select name="caso_fonte_hbsag" value={formData.caso_fonte_hbsag} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                  <option value="Não realizado">Não realizado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Anti-HBc</label>
                <select name="caso_fonte_anti_hbc" value={formData.caso_fonte_anti_hbc} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                  <option value="Não realizado">Não realizado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HepC</label>
                <select name="caso_fonte_hepc" value={formData.caso_fonte_hepc} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                  <option value="Não realizado">Não realizado</option>
                </select>
              </div>
            </div>
          </section>

          {/* Situação Vacinal */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Situação Vacinal do Acidentado</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hepatite B</label>
                <select name="vacina_hepatite_b" value={formData.vacina_hepatite_b} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="1 dose">1 dose</option>
                  <option value="2 doses">2 doses</option>
                  <option value="3 doses ou +">3 doses ou +</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vacina Dt</label>
                <select name="vacina_dt" value={formData.vacina_dt} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="sim">Sim</option>
                  <option value="não">Não</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vacina Varicela</label>
                <select name="vacina_varicela" value={formData.vacina_varicela} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Vacinado">Vacinado</option>
                  <option value="Teve a doença">Teve a doença</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data Anti-HBS</label>
                <input type="date" name="data_anti_hbs" value={formData.data_anti_hbs} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resultado Anti-HBS</label>
                <select name="resultado_anti_hbs" value={formData.resultado_anti_hbs} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="Reagente">Reagente</option>
                  <option value="Não Reagente">Não Reagente</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titulação</label>
                <input type="number" step="0.01" name="titulacao" value={formData.titulacao} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </section>

          {/* Conduta */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Conduta no Momento do Acidente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Início TARV</label>
                <input type="date" name="inicio_tarv" value={formData.inicio_tarv} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Início TARV Após o Acidente (auto-calculado)</label>
                <input type="text" name="inicio_tarv_apos_acidente" value={formData.inicio_tarv_apos_acidente} readOnly className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Esquema TARV</label>
                <select name="esquema_tarv" value={formData.esquema_tarv} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="TDF+3TC+DTG">TDF+3TC+DTG</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              {formData.esquema_tarv === "Outro" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Se outro, qual? *</label>
                  <input type="text" name="esquema_tarv_outro" value={formData.esquema_tarv_outro} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              )}
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Vacinas Indicadas</label>
              <div className="flex gap-4">
                {["Hepatite B", "Varicela"].map((vacina) => (
                  <label key={vacina} className="flex items-center space-x-2">
                    <input type="checkbox" checked={formData.vacinas_indicadas.includes(vacina)} onChange={() => handleMultiSelect("vacinas_indicadas", vacina)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-700">{vacina}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Exames */}
          <section className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Exames do Acidentado</h3>
            
            <div>
              <h4 className="text-md font-semibold text-gray-800 mb-3">Linha Base (Dia 0)</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data Exame</label>
                  <input type="date" name="data_exame_0" value={formData.data_exame_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">HIV</label>
                  <select name="hiv_0" value={formData.hiv_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    <option value="Reagente">Reagente</option>
                    <option value="Não Reagente">Não Reagente</option>
                    <option value="Não realizado">Não realizado</option>
                    <option value="Coletado">Coletado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">HbsAg</label>
                  <select name="hbsag_0" value={formData.hbsag_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    <option value="Reagente">Reagente</option>
                    <option value="Não Reagente">Não Reagente</option>
                    <option value="Não realizado">Não realizado</option>
                    <option value="Coletado">Coletado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Anti-HBc</label>
                  <select name="anti_hbc_0" value={formData.anti_hbc_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    <option value="Positivo">Positivo</option>
                    <option value="Negativo">Negativo</option>
                    <option value="Não realizado">Não realizado</option>
                    <option value="Coletado">Coletado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">HepC</label>
                  <select name="hepc_0" value={formData.hepc_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    <option value="Reagente">Reagente</option>
                    <option value="Não Reagente">Não Reagente</option>
                    <option value="Não realizado">Não realizado</option>
                    <option value="Coletado">Coletado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">VHC-PCR</label>
                  <select name="vhc_pcr_0" value={formData.vhc_pcr_0} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione...</option>
                    <option value="Reagente">Reagente</option>
                    <option value="Não Reagente">Não Reagente</option>
                    <option value="Não realizado">Não realizado</option>
                    <option value="Coletado">Coletado</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-md font-semibold text-gray-800 mb-3">Exames Complementares</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
                <label className="text-sm font-medium text-gray-700">Momento do Acidente:</label>
                {["ast", "alt", "u", "cr", "hmg"].map((exam) => (
                  <label key={exam} className="flex items-center space-x-2">
                    <input type="checkbox" name={`exames_momento_acidente_${exam}`} checked={formData[`exames_momento_acidente_${exam}` as keyof typeof formData] === 1} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-700 uppercase">{exam}</span>
                  </label>
                ))}
              </div>
              <textarea name="exames_momento_acidente_alteracao" value={formData.exames_momento_acidente_alteracao} onChange={handleChange} placeholder="Alterações observadas..." rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3 mt-4">
                <label className="text-sm font-medium text-gray-700">Após TARV:</label>
                {["ast", "alt", "u", "cr", "hmg"].map((exam) => (
                  <label key={exam} className="flex items-center space-x-2">
                    <input type="checkbox" name={`exames_apos_tarv_${exam}`} checked={formData[`exames_apos_tarv_${exam}` as keyof typeof formData] === 1} onChange={handleChange} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-700 uppercase">{exam}</span>
                  </label>
                ))}
              </div>
              <textarea name="exames_apos_tarv_alteracoes" value={formData.exames_apos_tarv_alteracoes} onChange={handleChange} placeholder="Alterações observadas..." rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
          </section>

          {/* TARV */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">TARV - Terapia Antirretroviral</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tempo/TARV (dias)</label>
                <input type="text" name="tempo_tarv_dias" value={formData.tempo_tarv_dias} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Suspende uso TARV</label>
                <select name="suspende_uso_tarv" value={formData.suspende_uso_tarv} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="sim">Sim</option>
                  <option value="não">Não</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Novo Esquema Adotado</label>
                <input type="text" name="novo_esquema_adotado" value={formData.novo_esquema_adotado} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Intolerância?</label>
                <input type="text" name="intolerancia" value={formData.intolerancia} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </section>

          {/* Dados Complementares */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Dados Complementares</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Parecer sobre o acidente</label>
                <textarea name="parecer_acidente" value={formData.parecer_acidente} onChange={handleChange} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Profissional que realizou o atendimento</label>
                <input type="text" name="profissional_atendimento" value={formData.profissional_atendimento} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CAT</label>
                <select name="cat" value={formData.cat} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecione...</option>
                  <option value="CLE">CLE</option>
                  <option value="CLT">CLT</option>
                  <option value="CLT-Funcamp">CLT-Funcamp</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail PAS</label>
                <input type="email" name="email_pas" value={formData.email_pas} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </section>

          {/* Outras Observações */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">Outras Observações</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outras Observações</label>
              <textarea name="outras_observacoes" value={formData.outras_observacoes} onChange={handleChange} rows={6} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
          </section>
        </form>

        <div className="flex justify-end items-center gap-4 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !validateRequiredFields()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading && <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Salvando" className="w-5 h-5 animate-spin" />}
            <Save className="w-4 h-4" />
            <span>{loading ? "Salvando..." : "Salvar Acidente Externo"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
