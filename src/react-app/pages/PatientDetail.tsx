import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { FileText, Plus, Phone, Edit2 } from "lucide-react";
import type { Patient, Ficha } from "@/shared/types";
import { format, parse, differenceInYears } from "date-fns";

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [fichas, setFichas] = useState<Ficha[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPatientAndFichas();
    }
  }, [id]);

  const fetchPatientAndFichas = async () => {
    try {
      const [patientRes, fichasRes] = await Promise.all([
        fetch(`/api/patients/${id}`),
        fetch(`/api/patients/${id}/fichas`),
      ]);
      const patientData = await patientRes.json();
      const fichasData = await fichasRes.json();
      setPatient(patientData);
      setFichas(fichasData);
    } catch (error) {
      console.error("Error fetching patient:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Em acompanhamento":
        return "bg-info-100 border-info-300 text-info-700";
      case "Pendente de Coleta":
        return "bg-warning-100 border-warning-300 text-warning-700";
      case "Abandono":
        return "bg-danger-100 border-danger-300 text-danger-700";
      case "Alta do Acompanhamento":
        return "bg-success-100 border-success-300 text-success-700";
      default:
        return "bg-slate-100 border-slate-300 text-slate-700";
    }
  };

  const formatPhoneForWhatsApp = (phone: string, ddd: string) => {
    if (!phone) return null;
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanDdd = ddd?.replace(/\D/g, "") || "";
    return `55${cleanDdd}${cleanPhone}`;
  };

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return null;
    return differenceInYears(new Date(), parse(birthDate, "yyyy-MM-dd", new Date()));
  };

  const handleStatusChange = async (fichaId: number, newStatus: string) => {
    try {
      await fetch(`/api/fichas/${fichaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      setFichas(prevFichas => 
        prevFichas.map(f => 
          f.id === fichaId ? { ...f, status: newStatus } : f
        )
      );
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Erro ao atualizar status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Paciente não encontrado</p>
      </div>
    );
  }

  const whatsappNumber = formatPhoneForWhatsApp(patient.telefone_celular || "", patient.ddd || "");
  const idade = calculateAge(patient.data_nascimento);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-primary-50 via-accent-50 to-primary-50 p-6 border border-primary-100">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-2xl font-semibold text-slate-900">
                {patient.nome_civil}
              </h1>
              <span className="inline-flex items-center rounded-full bg-primary-100 px-3 py-1 text-xs font-mono text-primary-700 font-semibold">
                ID: {patient.patient_id}
              </span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-slate-600">
              {idade && (
                <span className="flex items-center">
                  <span className="font-medium">{idade} anos</span>
                </span>
              )}
              <span>•</span>
              <span>{patient.sexo_nascimento}</span>
              {patient.is_gestante === "SIM" && (
                <>
                  <span>•</span>
                  <span className="text-accent-600 font-medium">Gestante</span>
                </>
              )}
            </div>
          </div>
          <Link
            to={`/patients/${patient.id}/editar`}
            className="inline-flex items-center rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary-200 hover:bg-primary-50 transition-all shadow-sm"
          >
            <Edit2 className="w-4 h-4 mr-2" />
            <span>Editar Cadastro</span>
          </Link>
        </div>
      </section>

      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-primary-700 mb-1 uppercase tracking-wide">
          Dados Pessoais
        </h2>
        <div className="h-px bg-gradient-to-r from-primary-200 to-transparent mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Nome Civil</p>
            <p className="text-sm font-medium text-slate-900">{patient.nome_civil}</p>
          </div>
          {patient.nome_social && (
            <div>
              <p className="text-xs text-slate-500 mb-0.5">Nome Social</p>
              <p className="text-sm font-medium text-slate-900">{patient.nome_social}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Data de Nascimento</p>
            <p className="text-sm font-medium text-slate-900">
              {format(
                parse(patient.data_nascimento, "yyyy-MM-dd", new Date()),
                "dd/MM/yyyy"
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Idade</p>
            <p className="text-sm font-medium text-slate-900">{idade ? `${idade} anos` : "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Nome da Mãe</p>
            <p className="text-sm font-medium text-slate-900">{patient.nome_mae}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Sexo de Nascimento</p>
            <p className="text-sm font-medium text-slate-900">{patient.sexo_nascimento}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Identidade de Gênero</p>
            <p className="text-sm font-medium text-slate-900">{patient.identidade_genero}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Escolaridade</p>
            <p className="text-sm font-medium text-slate-900">{patient.escolaridade}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Raça/Cor</p>
            <p className="text-sm font-medium text-slate-900">{patient.raca_cor}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Gestante</p>
            <p className="text-sm font-medium text-slate-900">{patient.is_gestante}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-primary-700 mb-1 uppercase tracking-wide">
          Endereço e Contato
        </h2>
        <div className="h-px bg-gradient-to-r from-primary-200 to-transparent mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-0.5">CEP</p>
            <p className="text-sm font-medium text-slate-900">{patient.cep}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Logradouro</p>
            <p className="text-sm font-medium text-slate-900">{patient.logradouro}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Número</p>
            <p className="text-sm font-medium text-slate-900">{patient.numero || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Complemento</p>
            <p className="text-sm font-medium text-slate-900">{patient.complemento || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Bairro</p>
            <p className="text-sm font-medium text-slate-900">{patient.bairro}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Cidade</p>
            <p className="text-sm font-medium text-slate-900">{patient.cidade}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Distrito</p>
            <p className="text-sm font-medium text-slate-900">{patient.distrito || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Telefone Celular</p>
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-slate-900">
                {patient.ddd && `(${patient.ddd}) `}
                {patient.telefone_celular || "-"}
              </p>
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center p-1 bg-success-600 hover:bg-success-700 text-white rounded transition-colors"
                  title="Abrir WhatsApp"
                >
                  <Phone className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Telefone Residencial</p>
            <p className="text-sm font-medium text-slate-900">
              {patient.telefone_residencial || "-"}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Ramal</p>
            <p className="text-sm font-medium text-slate-900">{patient.ramal || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">E-mail</p>
            <p className="text-sm font-medium text-slate-900">{patient.email || "-"}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-primary-700 mb-1 uppercase tracking-wide">
          Dados Profissionais
        </h2>
        <div className="h-px bg-gradient-to-r from-primary-200 to-transparent mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Profissão</p>
            <p className="text-sm font-medium text-slate-900">{patient.profissao || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Ocupação</p>
            <p className="text-sm font-medium text-slate-900">
              {patient.ocupacao === "OUTRO" && patient.ocupacao_outro
                ? patient.ocupacao_outro
                : patient.ocupacao}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Tempo na Função</p>
            <p className="text-sm font-medium text-slate-900">{patient.tempo_funcao || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Contrato de Trabalho</p>
            <p className="text-sm font-medium text-slate-900">{patient.contrato_trabalho}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-primary-700 uppercase tracking-wide">
              Fichas de Atendimento
            </h2>
          </div>
          <Link
            to={`/fichas/nova?patientId=${patient.id}`}
            className="inline-flex items-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 transition-all"
          >
            <Plus className="w-4 h-4 mr-2" />
            <span>Novo Atendimento</span>
          </Link>
        </div>
        {fichas.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Nenhuma ficha cadastrada</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fichas.map((ficha) => (
              <div
                key={ficha.id}
                className={`p-4 rounded-lg border-2 transition-all ${getStatusColor(
                  ficha.status
                )}`}
              >
                <div className="flex items-center justify-between">
                  <Link
                    to={`/fichas/${ficha.id}`}
                    className="flex-1 hover:opacity-80 transition-opacity"
                  >
                    <p className="font-mono text-sm font-semibold">
                      {ficha.ficha_id}
                    </p>
                    <p className="text-sm mt-1 opacity-80">
                      {format(
                        new Date(ficha.data_hora_notificacao),
                        "dd/MM/yyyy HH:mm"
                      )}
                    </p>
                  </Link>
                  <div className="text-right ml-4">
                    <select
                      value={ficha.status}
                      onChange={(e) => handleStatusChange(ficha.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      disabled={ficha.status === "Alta do Acompanhamento"}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium bg-white border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                        ficha.status === "Alta do Acompanhamento" 
                          ? "opacity-60 cursor-not-allowed" 
                          : "cursor-pointer hover:border-slate-400"
                      }`}
                    >
                      <option value="Em acompanhamento">Em acompanhamento</option>
                      <option value="Pendente de Coleta">Pendente de Coleta</option>
                      <option value="Pendente resultado de exame">Pendente resultado de exame</option>
                      <option value="Abandono">Abandono</option>
                      <option value="Alta do Acompanhamento">Alta do Acompanhamento</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
