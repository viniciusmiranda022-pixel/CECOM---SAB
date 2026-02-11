import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Phone } from "lucide-react";
import type { Patient } from "@/shared/types";
import { differenceInYears } from "date-fns";

export default function PatientEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [idade, setIdade] = useState<number | null>(null);
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchPatient();
    }
  }, [id]);

  const fetchPatient = async () => {
    try {
      const response = await fetch(`/api/patients/${id}`);
      const data: Patient = await response.json();
      setFormData(data);
      if (data.data_nascimento) {
        calculateAge(data.data_nascimento);
      }
    } catch (error) {
      console.error("Error fetching patient:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate: string) => {
    if (birthDate) {
      const age = differenceInYears(new Date(), new Date(birthDate));
      setIdade(age);
    }
  };

  const handleCepBlur = async () => {
    if (formData.cep && formData.cep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${formData.cep}/json/`);
        const data = await response.json();
        if (!data.erro) {
          setFormData((prev: any) => ({
            ...prev,
            logradouro: data.logradouro || "",
            bairro: data.bairro || "",
            cidade: data.localidade || "",
          }));
        }
      } catch (error) {
        console.error("Error fetching CEP:", error);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await fetch(`/api/patients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      navigate(`/patients/${id}`);
    } catch (error) {
      console.error("Error updating patient:", error);
      alert("Erro ao atualizar paciente");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));

    if (name === "data_nascimento") {
      calculateAge(value);
    }

    if (name === "sexo_nascimento" && value === "Masculino") {
      setFormData((prev: any) => ({ ...prev, is_gestante: "NÃO SE APLICA" }));
    }
  };

  const formatPhoneForWhatsApp = (phone: string) => {
    if (!phone) return null;
    const cleanPhone = phone.replace(/\D/g, "");
    return `55${cleanPhone}`;
  };

  const whatsappNumber = formData ? formatPhoneForWhatsApp(formData.telefone_celular || "") : null;

  if (loading || !formData) {
    return (
      <div className="flex items-center justify-center py-12">
        <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Editar Paciente</h1>
        <p className="text-sm text-slate-500 mt-1">Atualizar cadastro do paciente</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-primary-700 uppercase tracking-wide">Dados Gerais</h3>
          <p className="text-xs text-slate-500 mb-4">Informações principais do paciente</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nome Civil *
              </label>
              <input
                type="text"
                name="nome_civil"
                value={formData.nome_civil}
                onChange={handleChange}
                required
                className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Social
              </label>
              <input
                type="text"
                name="nome_social"
                value={formData.nome_social || ""}
                onChange={handleChange}
                placeholder="Se aplicável"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Nascimento *
              </label>
              <input
                type="date"
                name="data_nascimento"
                value={formData.data_nascimento}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Idade
              </label>
              <input
                type="text"
                value={idade !== null ? `${idade} anos` : ""}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome da Mãe *
              </label>
              <input
                type="text"
                name="nome_mae"
                value={formData.nome_mae}
                onChange={handleChange}
                required
                placeholder="Nome completo da mãe"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sexo de Nascimento *
              </label>
              <select
                name="sexo_nascimento"
                value={formData.sexo_nascimento}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Feminino">Feminino</option>
                <option value="Masculino">Masculino</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Identidade de Gênero *
              </label>
              <select
                name="identidade_genero"
                value={formData.identidade_genero}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Mulher">Mulher</option>
                <option value="Homem">Homem</option>
                <option value="Gay">Gay</option>
                <option value="Lésbica">Lésbica</option>
                <option value="Mulher Trans">Mulher Trans</option>
                <option value="Homem Trans">Homem Trans</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Escolaridade *
              </label>
              <select
                name="escolaridade"
                value={formData.escolaridade}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="ENSINO FUNDAMENTAL INCOMPLETO">Ensino Fundamental Incompleto</option>
                <option value="ENSINO FUNDAMENTAL COMPLETO">Ensino Fundamental Completo</option>
                <option value="ENSINO MÉDIO INCOMPLETO">Ensino Médio Incompleto</option>
                <option value="ENSINO MÉDIO COMPLETO">Ensino Médio Completo</option>
                <option value="ENSINO SUPERIOR INCOMPLETO">Ensino Superior Incompleto</option>
                <option value="ENSINO SUPERIOR COMPLETO">Ensino Superior Completo</option>
                <option value="PÓS GRADUAÇÃO INCOMPLETA">Pós Graduação Incompleta</option>
                <option value="PÓS GRADUAÇÃO COMPLETA">Pós Graduação Completa</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Raça/Cor *
              </label>
              <select
                name="raca_cor"
                value={formData.raca_cor}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Branco(a)">Branco(a)</option>
                <option value="Pardo(a)">Pardo(a)</option>
                <option value="Preto(a)">Preto(a)</option>
                <option value="Amarelo(a)">Amarelo(a)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gestante *
              </label>
              <select
                name="is_gestante"
                value={formData.is_gestante}
                onChange={handleChange}
                disabled={formData.sexo_nascimento === "Masculino"}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="SIM">Sim</option>
                <option value="NÃO">Não</option>
                <option value="NÃO SE APLICA">Não se aplica</option>
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-primary-700 uppercase tracking-wide">Dados do Paciente</h3>
          <p className="text-xs text-slate-500 mb-4">Endereço, contato e informações profissionais</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CEP *
              </label>
              <input
                type="text"
                name="cep"
                value={formData.cep}
                onChange={handleChange}
                onBlur={handleCepBlur}
                maxLength={8}
                required
                placeholder="00000000"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logradouro *
              </label>
              <input
                type="text"
                name="logradouro"
                value={formData.logradouro}
                onChange={handleChange}
                required
                placeholder="Rua, Avenida, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bairro *
              </label>
              <input
                type="text"
                name="bairro"
                value={formData.bairro}
                onChange={handleChange}
                required
                placeholder="Nome do bairro"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cidade *
              </label>
              <input
                type="text"
                name="cidade"
                value={formData.cidade}
                onChange={handleChange}
                required
                placeholder="Nome da cidade"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número
              </label>
              <input
                type="text"
                name="numero"
                value={formData.numero || ""}
                onChange={handleChange}
                placeholder="Número do endereço"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Complemento
              </label>
              <input
                type="text"
                name="complemento"
                value={formData.complemento || ""}
                onChange={handleChange}
                placeholder="Apartamento, bloco, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Distrito
              </label>
              <input
                type="text"
                name="distrito"
                value={formData.distrito || ""}
                onChange={handleChange}
                placeholder="Nome do distrito"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone Celular
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="telefone_celular"
                  value={formData.telefone_celular || ""}
                  onChange={handleChange}
                  placeholder="(19) 999999999"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    title="Abrir WhatsApp"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone Residencial
              </label>
              <input
                type="text"
                name="telefone_residencial"
                value={formData.telefone_residencial || ""}
                onChange={handleChange}
                placeholder="(19) 33334444"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ramal
              </label>
              <input
                type="text"
                name="ramal"
                value={formData.ramal || ""}
                onChange={handleChange}
                placeholder="Ramal do telefone"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profissão
              </label>
              <input
                type="text"
                name="profissao"
                value={formData.profissao || ""}
                onChange={handleChange}
                placeholder="Ex: Enfermeiro, Médico, Técnico"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ocupação *
              </label>
              <select
                name="ocupacao"
                value={formData.ocupacao}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="ENFERMEIRO(A)">Enfermeiro(a)</option>
                <option value="MÉDICO(A)">Médico(a)</option>
                <option value="ALUNO(A)">Aluno(a)</option>
                <option value="RESIDENTE DE ENFERMAGEM">Residente de Enfermagem</option>
                <option value="MÉDICO RESIDENTE DE CLÍNICA">Médico Residente de Clínica</option>
                <option value="OUTRO">Outro</option>
              </select>
            </div>
            {formData.ocupacao === "OUTRO" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Se outro, qual? *
                </label>
                <input
                  type="text"
                  name="ocupacao_outro"
                  value={formData.ocupacao_outro || ""}
                  onChange={handleChange}
                  required
                  placeholder="Especificar ocupação"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tempo na Função
              </label>
              <input
                type="text"
                name="tempo_funcao"
                value={formData.tempo_funcao || ""}
                onChange={handleChange}
                placeholder="Ex: 2 anos e 3 meses"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gestante *
              </label>
              <select
                name="is_gestante"
                value={formData.is_gestante}
                onChange={handleChange}
                disabled={formData.sexo_nascimento === "Masculino"}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="SIM">Sim</option>
                <option value="NÃO">Não</option>
                <option value="NÃO SE APLICA">Não se aplica</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contrato de Trabalho *
              </label>
              <select
                name="contrato_trabalho"
                value={formData.contrato_trabalho}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Residente">Residente</option>
                <option value="CLT">CLT</option>
                <option value="CLE">CLE</option>
                <option value="CLT-Funcamp">CLT-Funcamp</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                required
                placeholder="email@exemplo.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(`/patients/${id}`)}
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary-200 hover:bg-primary-50 transition-all shadow-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving && <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Salvando" className="w-4 h-4 animate-spin mr-2" />}
            <span>{saving ? "Salvando..." : "Salvar Alterações"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
