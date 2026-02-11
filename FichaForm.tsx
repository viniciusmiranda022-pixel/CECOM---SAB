import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Save, ChevronLeft, ChevronRight } from "lucide-react";
import FichaFormTabs from "@/react-app/components/FichaFormTabs";
import ExternalAccidentModal from "@/react-app/components/ExternalAccidentModal";
import { differenceInHours, format as formatDate } from "date-fns";

const tabs = [
  "dados_gerais",
  "dados_acidente",
  "caso_fonte",
  "situacao_vacinal",
  "conduta",
  "exames",
  "tarv",
  "dados_complementares",
  "outras_observacoes",
];

export default function FichaForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patientId");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("dados_gerais");
  const [showExternalModal, setShowExternalModal] = useState(false);
  const [visitedTabs, setVisitedTabs] = useState<string[]>(["dados_gerais"]);

  const getBrasiliaTime = () => {
    const now = new Date();
    // Convert to Brasilia time (GMT-3)
    const brasiliaOffset = -3 * 60; // -3 hours in minutes
    const localOffset = now.getTimezoneOffset(); // local timezone offset in minutes
    const brasiliaTime = new Date(now.getTime() + (brasiliaOffset - localOffset) * 60 * 1000);
    return brasiliaTime.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    // Dados Gerais
    data_hora_notificacao: getBrasiliaTime(),
    status: "Em acompanhamento",
    is_acidente_externo_unicamp: 0,
    
    // Dados do Acidente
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
    
    // Caso-fonte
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
    
    // Situação Vacinal
    vacina_hepatite_b: "",
    vacina_dt: "",
    vacina_varicela: "",
    data_anti_hbs: "",
    resultado_anti_hbs: "",
    titulacao: "",
    
    // Conduta
    inicio_tarv: "",
    inicio_tarv_apos_acidente: "",
    esquema_tarv: "",
    esquema_tarv_outro: "",
    vacinas_indicadas: "",
    
    // Exames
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
    
    // TARV
    tempo_tarv_dias: "",
    suspende_uso_tarv: "",
    novo_esquema_adotado: "",
    intolerancia: "",
    
    // Dados Complementares
    parecer_acidente: "",
    profissional_atendimento: "",
    cat: "",
    primeira_convocacao: "",
    segunda_convocacao: "",
    terceira_convocacao: "",
    email_pas: "",
    
    // Outras Observações
    outras_observacoes: "",
  });

  useEffect(() => {
    // Calculate auto dates for convocações when data_hora_notificacao changes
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
    // Calculate tempo TARV in hours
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

  // Auto-preencher datas de exames baseado na linha base (dia 0)
  useEffect(() => {
    if (formData.data_exame_0) {
      const baseDate = new Date(formData.data_exame_0);
      
      const date30 = new Date(baseDate);
      date30.setDate(date30.getDate() + 30);
      
      const date90 = new Date(baseDate);
      date90.setDate(date90.getDate() + 90);
      
      const date180 = new Date(baseDate);
      date180.setDate(date180.getDate() + 180);
      
      setFormData(prev => ({
        ...prev,
        data_exame_30: prev.data_exame_30 || date30.toISOString().slice(0, 10),
        data_exame_90: prev.data_exame_90 || date90.toISOString().slice(0, 10),
        data_exame_180: prev.data_exame_180 || date180.toISOString().slice(0, 10),
      }));
    }
  }, [formData.data_exame_0]);

  const validateRequiredFields = () => {
    // Required fields validation
    if (!formData.data_hora_notificacao) return false;
    if (!formData.caso_fonte_conhecida) return false;
    if (!formData.janela_imunologica) return false;
    
    // Conditional required fields
    if (formData.instituicao === "Outro" && !formData.instituicao_outro) return false;
    if (formData.local_acidente === "Outro" && !formData.local_acidente_outro) return false;
    if (formData.tipo_exposicao === "Outro" && !formData.tipo_exposicao_outro) return false;
    if (formData.esquema_tarv === "Outro" && !formData.esquema_tarv_outro) return false;
    
    return true;
  };

  const validateTab = (tabId: string): boolean => {
    switch (tabId) {
      case "dados_gerais":
        return !!(formData.data_hora_notificacao && formData.status);
      case "caso_fonte":
        return !!(formData.caso_fonte_conhecida && formData.janela_imunologica);
      case "dados_acidente":
        if (formData.instituicao === "Outro" && !formData.instituicao_outro) return false;
        if (formData.local_acidente === "Outro" && !formData.local_acidente_outro) return false;
        if (formData.tipo_exposicao === "Outro" && !formData.tipo_exposicao_outro) return false;
        return true;
      case "conduta":
        if (formData.esquema_tarv === "Outro" && !formData.esquema_tarv_outro) return false;
        return true;
      default:
        return true;
    }
  };

  const getTabValidation = (): Record<string, boolean> => {
    const validation: Record<string, boolean> = {};
    visitedTabs.forEach(tab => {
      validation[tab] = validateTab(tab);
    });
    return validation;
  };

  const handleNext = () => {
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      const nextTab = tabs[currentIndex + 1];
      setActiveTab(nextTab);
      if (!visitedTabs.includes(nextTab)) {
        setVisitedTabs([...visitedTabs, nextTab]);
      }
    }
  };

  const handlePrevious = () => {
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(tabs[currentIndex - 1]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) {
      alert("ID do paciente não encontrado");
      return;
    }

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
      navigate(`/fichas/${ficha.id}`);
    } catch (error) {
      console.error("Error creating ficha:", error);
      alert("Erro ao criar ficha");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked ? 1 : 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // Open external accident modal when "Sim" is selected
      if (name === "is_acidente_externo_unicamp" && value === "1") {
        setShowExternalModal(true);
      }
    }
  };

  const handleExternalModalClose = () => {
    setShowExternalModal(false);
    // Reset to "Não" when modal is closed without saving
    setFormData(prev => ({ ...prev, is_acidente_externo_unicamp: 0 }));
  };

  const handleExternalModalSuccess = (fichaId: number) => {
    setShowExternalModal(false);
    navigate(`/fichas/${fichaId}`);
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

  const isExternoUnicamp = formData.is_acidente_externo_unicamp === 1;
  const isFirstTab = tabs.indexOf(activeTab) === 0;
  const isLastTab = tabs.indexOf(activeTab) === tabs.length - 1;
  const canSave = validateRequiredFields();

  return (
    <>
      <ExternalAccidentModal
        isOpen={showExternalModal}
        onClose={handleExternalModalClose}
        patientId={patientId || ""}
        onSuccess={handleExternalModalSuccess}
      />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nova Ficha de Atendimento</h1>
          <p className="text-gray-600 mt-1">Registrar novo acidente biológico</p>
        </div>

        <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <FichaFormTabs activeTab={activeTab} tabValidation={getTabValidation()} />

          <div className="p-6 min-h-[400px]">
            {/* Dados Gerais */}
            {activeTab === "dados_gerais" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Dados Gerais</h3>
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Acidente Externo à Unicamp? *
                    </label>
                    <select
                      name="is_acidente_externo_unicamp"
                      value={formData.is_acidente_externo_unicamp}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={0}>Não</option>
                      <option value={1}>Sim</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Dados do Acidente */}
            {activeTab === "dados_acidente" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Dados do Acidente</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data e Hora do Acidente
                    </label>
                    <input
                      type="datetime-local"
                      name="data_hora_acidente"
                      value={formData.data_hora_acidente}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Horas Trabalhadas
                    </label>
                    <input
                      type="text"
                      name="horas_trabalhadas"
                      value={formData.horas_trabalhadas}
                      onChange={handleChange}
                      placeholder="HH:MM:SS"
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Instituição
                    </label>
                    <select
                      name="instituicao"
                      value={formData.instituicao}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="Caism">Caism</option>
                      <option value="Cecom">Cecom</option>
                      <option value="HC">HC</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                  {formData.instituicao === "Outro" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Se outra, qual? *
                      </label>
                      <input
                        type="text"
                        name="instituicao_outro"
                        value={formData.instituicao_outro}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      1º Atendimento
                    </label>
                    <select
                      name="primeiro_atendimento"
                      value={formData.primeiro_atendimento}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="Caism">Caism</option>
                      <option value="Cecom">Cecom</option>
                      <option value="HC">HC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Local do Acidente
                    </label>
                    <select
                      name="local_acidente"
                      value={formData.local_acidente}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Se outro, qual? *
                      </label>
                      <input
                        type="text"
                        name="local_acidente_outro"
                        value={formData.local_acidente_outro}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo de Exposição
                    </label>
                    <select
                      name="tipo_exposicao"
                      value={formData.tipo_exposicao}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Se outro, qual? *
                      </label>
                      <input
                        type="text"
                        name="tipo_exposicao_outro"
                        value={formData.tipo_exposicao_outro}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Circunstância do Acidente
                    </label>
                    <select
                      name="circunstancia_acidente"
                      value={formData.circunstancia_acidente}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="procedimento cirúrgico">Procedimento cirúrgico</option>
                      <option value="sutura">Sutura</option>
                      <option value="procedimento em laboratório de anatomia patológica">Procedimento em laboratório de anatomia patológica</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Agente Causador
                    </label>
                    <select
                      name="agente_causador"
                      value={formData.agente_causador}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="lâmina de bisturi">Lâmina de bisturi</option>
                      <option value="agulha 30x7">Agulha 30x7</option>
                      <option value="agulha de sutura/sem luz">Agulha de sutura/sem luz</option>
                      <option value="nalhava">Nalhava</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Material Orgânico
                    </label>
                    <select
                      name="material_organico"
                      value={formData.material_organico}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="sangue">Sangue</option>
                      <option value="urina">Urina</option>
                      <option value="sêmen">Sêmen</option>
                      <option value="secreção pleural">Secreção pleural</option>
                      <option value="bx formalizada/parafina/congelada">Bx formalizada/parafina/congelada</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Uso de EPI adequado?
                    </label>
                    <select
                      name="uso_epi_adequado"
                      value={formData.uso_epi_adequado}
                      onChange={handleChange}
                      disabled={isExternoUnicamp}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="sim">Sim</option>
                      <option value="não">Não</option>
                    </select>
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    EPIs Utilizados
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {["luvas", "oculos", "mascara", "avental", "protecao", "bota"].map((epi) => (
                      <label key={epi} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name={`epi_${epi}`}
                          checked={formData[`epi_${epi}` as keyof typeof formData] === 1}
                          onChange={handleChange}
                          disabled={isExternoUnicamp}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 capitalize">{epi === "oculos" ? "Óculos" : epi === "protecao" ? "Proteção" : epi}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição da Ocorrência
                  </label>
                  <textarea
                    name="descricao_ocorrencia"
                    value={formData.descricao_ocorrencia}
                    onChange={handleChange}
                    rows={4}
                    disabled={isExternoUnicamp}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                      isExternoUnicamp ? "bg-gray-100 opacity-50" : ""
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Caso-fonte */}
            {activeTab === "caso_fonte" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Dados do Caso-fonte</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Caso-fonte Conhecida? *
                    </label>
                    <select
                      name="caso_fonte_conhecida"
                      value={formData.caso_fonte_conhecida}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="sim">Sim</option>
                      <option value="não">Não</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome do Caso-fonte
                    </label>
                    <input
                      type="text"
                      name="nome_caso_fonte"
                      value={formData.nome_caso_fonte}
                      onChange={handleChange}
                      disabled={formData.caso_fonte_conhecida !== "sim"}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        formData.caso_fonte_conhecida !== "sim" ? "bg-gray-100 opacity-50" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HC/PM
                    </label>
                    <input
                      type="text"
                      name="hc_pm"
                      value={formData.hc_pm}
                      onChange={handleChange}
                      disabled={formData.caso_fonte_conhecida !== "sim"}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        formData.caso_fonte_conhecida !== "sim" ? "bg-gray-100 opacity-50" : ""
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Janela Imunológica? *
                    </label>
                    <select
                      name="janela_imunologica"
                      value={formData.janela_imunologica}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Sim">Sim</option>
                      <option value="Não">Não</option>
                    </select>
                  </div>
                </div>

                <h4 className="text-md font-semibold text-gray-900 mt-6 mb-2">Exames do Caso-fonte</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data Exame
                    </label>
                    <input
                      type="date"
                      name="caso_fonte_data_exame"
                      value={formData.caso_fonte_data_exame}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HIV-TR
                    </label>
                    <select
                      name="caso_fonte_hiv_tr"
                      value={formData.caso_fonte_hiv_tr}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                      <option value="Não realizado">Não realizado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HIV
                    </label>
                    <select
                      name="caso_fonte_hiv"
                      value={formData.caso_fonte_hiv}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                      <option value="Não realizado">Não realizado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HbsAg
                    </label>
                    <select
                      name="caso_fonte_hbsag"
                      value={formData.caso_fonte_hbsag}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                      <option value="Não realizado">Não realizado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Anti-HBc
                    </label>
                    <select
                      name="caso_fonte_anti_hbc"
                      value={formData.caso_fonte_anti_hbc}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                      <option value="Não realizado">Não realizado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HepC
                    </label>
                    <select
                      name="caso_fonte_hepc"
                      value={formData.caso_fonte_hepc}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                      <option value="Não realizado">Não realizado</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Situação Vacinal */}
            {activeTab === "situacao_vacinal" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Situação Vacinal do Acidentado</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Hepatite B
                    </label>
                    <select
                      name="vacina_hepatite_b"
                      value={formData.vacina_hepatite_b}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="1 dose">1 dose</option>
                      <option value="2 doses">2 doses</option>
                      <option value="3 doses ou +">3 doses ou +</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Vacina Dt
                    </label>
                    <select
                      name="vacina_dt"
                      value={formData.vacina_dt}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="sim">Sim</option>
                      <option value="não">Não</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Vacina Varicela
                    </label>
                    <select
                      name="vacina_varicela"
                      value={formData.vacina_varicela}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Vacinado">Vacinado</option>
                      <option value="Teve a doença">Teve a doença</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data Anti-HBS
                    </label>
                    <input
                      type="date"
                      name="data_anti_hbs"
                      value={formData.data_anti_hbs}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Resultado Anti-HBS
                    </label>
                    <select
                      name="resultado_anti_hbs"
                      value={formData.resultado_anti_hbs}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="Reagente">Reagente</option>
                      <option value="Não Reagente">Não Reagente</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Titulação
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="titulacao"
                      value={formData.titulacao}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Conduta */}
            {activeTab === "conduta" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Conduta no Momento do Acidente</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Início TARV
                    </label>
                    <input
                      type="date"
                      name="inicio_tarv"
                      value={formData.inicio_tarv}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Início TARV Após o Acidente (auto-calculado)
                    </label>
                    <input
                      type="text"
                      name="inicio_tarv_apos_acidente"
                      value={formData.inicio_tarv_apos_acidente}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Esquema TARV
                    </label>
                    <select
                      name="esquema_tarv"
                      value={formData.esquema_tarv}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="TDF+3TC+DTG">TDF+3TC+DTG</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                  {formData.esquema_tarv === "Outro" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Se outro, qual? *
                      </label>
                      <input
                        type="text"
                        name="esquema_tarv_outro"
                        value={formData.esquema_tarv_outro}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vacinas Indicadas
                  </label>
                  <div className="flex gap-4">
                    {["Hepatite B", "Varicela"].map((vacina) => (
                      <label key={vacina} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.vacinas_indicadas.includes(vacina)}
                          onChange={() => handleMultiSelect("vacinas_indicadas", vacina)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{vacina}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Exames - Condensed version showing only key sections */}
            {activeTab === "exames" && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Exames do Acidentado</h3>
                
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
              </div>
            )}

            {/* TARV */}
            {activeTab === "tarv" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">TARV - Terapia Antirretroviral</h3>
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
              </div>
            )}

            {/* Dados Complementares */}
            {activeTab === "dados_complementares" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Dados Complementares</h3>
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
              </div>
            )}

            {/* Outras Observações */}
            {activeTab === "outras_observacoes" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Outras Observações</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Outras Observações</label>
                  <textarea name="outras_observacoes" value={formData.outras_observacoes} onChange={handleChange} rows={6} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={isFirstTab}
              className="flex items-center space-x-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>

              {isLastTab ? (
                <button
                  type="submit"
                  disabled={loading || !canSave}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {loading && <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Salvando" className="w-5 h-5 animate-spin" />}
                  <Save className="w-4 h-4" />
                  <span>{loading ? "Salvando..." : "Salvar Ficha"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 shadow-lg"
                >
                  <span>Próximo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        </form>
      </div>
    </>
  );
}
