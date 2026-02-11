import { useEffect, useState } from "react";
import { Calendar, Phone, Clock, Bug, Info } from "lucide-react";
import { Link } from "react-router";
import ContatoModal from "@/react-app/components/ContatoModal";
import type { PacienteContato } from "@/shared/types";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [atendimentosDia, setAtendimentosDia] = useState(0);
  const [pendentesColeta, setPendentesColeta] = useState(0);
  const [hivPositivos, setHivPositivos] = useState(0);
  const [hepBPositivos, setHepBPositivos] = useState(0);
  const [hepCPositivos, setHepCPositivos] = useState(0);
  const [contato30, setContato30] = useState<PacienteContato[]>([]);
  const [contato90, setContato90] = useState<PacienteContato[]>([]);
  const [contato180, setContato180] = useState<PacienteContato[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDias, setModalDias] = useState("");
  const [modalPacientes, setModalPacientes] = useState<PacienteContato[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, contato30Res, contato90Res, contato180Res] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/pacientes-contato/30"),
        fetch("/api/pacientes-contato/90"),
        fetch("/api/pacientes-contato/180"),
      ]);

      const dashboardData = await dashboardRes.json();
      const pacientes30 = await contato30Res.json();
      const pacientes90 = await contato90Res.json();
      const pacientes180 = await contato180Res.json();

      setAtendimentosDia(dashboardData.atendimentos_dia || 0);
      setPendentesColeta(dashboardData.pendentes_coleta_backlog || 0);
      setHivPositivos(dashboardData.hiv_positivos_dia || 0);
      setHepBPositivos(dashboardData.hep_b_positivos_dia || 0);
      setHepCPositivos(dashboardData.hep_c_positivos_dia || 0);
      setContato30(pacientes30);
      setContato90(pacientes90);
      setContato180(pacientes180);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (dias: string, pacientes: PacienteContato[]) => {
    setModalDias(dias);
    setModalPacientes(pacientes);
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  // Calcular quantos pacientes estão atrasados em cada janela
  const contato30Atrasados = contato30.filter(p => {
    const notificationDate = new Date(p.data_hora_notificacao);
    const today = new Date();
    const diasAtraso = Math.floor((today.getTime() - notificationDate.getTime()) / (1000 * 60 * 60 * 24));
    return diasAtraso > 30;
  }).length;

  const contato90Atrasados = contato90.filter(p => {
    const notificationDate = new Date(p.data_hora_notificacao);
    const today = new Date();
    const diasAtraso = Math.floor((today.getTime() - notificationDate.getTime()) / (1000 * 60 * 60 * 24));
    return diasAtraso > 90;
  }).length;

  const contato180Atrasados = contato180.filter(p => {
    const notificationDate = new Date(p.data_hora_notificacao);
    const today = new Date();
    const diasAtraso = Math.floor((today.getTime() - notificationDate.getTime()) / (1000 * 60 * 60 * 24));
    return diasAtraso > 180;
  }).length;

  const cards = [
    {
      title: "Atendimentos do Dia",
      value: atendimentosDia,
      icon: Calendar,
      gradientColor: "from-info-500 to-info-600",
      iconBg: "bg-gradient-to-br from-info-500 to-info-600",
      link: `/relatorios?data_inicio=${today}&data_fim=${today}&acidente_externo=nao`,
      isLink: true,
      description: "Todos os atendimentos internos do dia",
    },
    {
      title: "Pendentes de Coleta",
      value: pendentesColeta,
      icon: Clock,
      gradientColor: "from-warning-500 to-warning-600",
      iconBg: "bg-gradient-to-br from-warning-500 to-warning-600",
      link: `/relatorios?status=Pendente de Coleta&acidente_externo=nao&data_inicio=2000-01-01&data_fim=${today}`,
      isLink: true,
      description: "Fichas aguardando exames",
    },
    {
      title: "HIV Reagente",
      value: hivPositivos,
      icon: Bug,
      gradientColor: "from-danger-500 to-danger-600",
      iconBg: "bg-gradient-to-br from-danger-500 to-danger-600",
      link: `/relatorios?data_inicio=${today}&data_fim=${today}&hiv_positivo=true&acidente_externo=nao`,
      isLink: true,
      description: "Total de casos reagentes",
    },
    {
      title: "Hepatite B Reagente",
      value: hepBPositivos,
      icon: Bug,
      gradientColor: "from-accent-500 to-accent-600",
      iconBg: "bg-gradient-to-br from-accent-500 to-accent-600",
      link: `/relatorios?data_inicio=${today}&data_fim=${today}&hep_b_positivo=true&acidente_externo=nao`,
      isLink: true,
      description: "Total de casos reagentes",
    },
    {
      title: "Hepatite C Reagente",
      value: hepCPositivos,
      icon: Bug,
      gradientColor: "from-purple-500 to-purple-600",
      iconBg: "bg-gradient-to-br from-purple-500 to-purple-600",
      link: `/relatorios?data_inicio=${today}&data_fim=${today}&hep_c_positivo=true&acidente_externo=nao`,
      isLink: true,
      description: "Total de casos reagentes",
    },
    {
      title: "Contato 30 Dias",
      value: contato30.length,
      atrasados: contato30Atrasados,
      icon: Phone,
      gradientColor: "from-success-500 to-success-600",
      iconBg: "bg-gradient-to-br from-success-500 to-success-600",
      onClick: () => openModal("30", contato30),
      isLink: false,
      description: "Pacientes para acompanhamento",
    },
    {
      title: "Contato 90 Dias",
      value: contato90.length,
      atrasados: contato90Atrasados,
      icon: Phone,
      gradientColor: "from-teal-500 to-teal-600",
      iconBg: "bg-gradient-to-br from-teal-500 to-teal-600",
      onClick: () => openModal("90", contato90),
      isLink: false,
      description: "Pacientes para acompanhamento",
    },
    {
      title: "Contato 180 Dias",
      value: contato180.length,
      atrasados: contato180Atrasados,
      icon: Phone,
      gradientColor: "from-cyan-500 to-cyan-600",
      iconBg: "bg-gradient-to-br from-cyan-500 to-cyan-600",
      onClick: () => openModal("180", contato180),
      isLink: false,
      description: "Pacientes para acompanhamento",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Indicadores de Atendimento</h1>
          <p className="text-sm text-slate-500 mt-1">
            Visão geral dos atendimentos e acompanhamentos
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Última atualização</p>
          <p className="text-sm font-semibold text-slate-900">
            {new Date().toLocaleString("pt-BR")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;

          if (card.isLink && card.link) {
            return (
              <Link
                key={card.title}
                to={card.link}
                className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md border border-slate-100"
              >
                <div className="flex-1">
                  <p className="text-xs font-medium uppercase text-slate-500">{card.title}</p>
                  <p className="mt-1 text-3xl font-semibold text-slate-900">{card.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{card.description}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg} text-white shadow-sm`}>
                  <Icon className="w-6 h-6" strokeWidth={2} />
                </div>
              </Link>
            );
          }

          return (
            <button
              key={card.title}
              onClick={card.onClick}
              type="button"
              className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md w-full text-left border border-slate-100"
            >
              <div className="flex-1">
                <p className="text-xs font-medium uppercase text-slate-500">{card.title}</p>
                <div className="flex items-baseline space-x-2 mt-1">
                  <p className="text-3xl font-semibold text-slate-900">{card.value}</p>
                  {card.atrasados !== undefined && card.atrasados > 0 && (
                    <span className="px-2 py-0.5 bg-warning-100 text-warning-700 text-xs font-bold rounded-lg">
                      {`>${card.title.includes("30") ? "30" : card.title.includes("90") ? "90" : "180"}`}
                    </span>
                  )}
                </div>
                {card.atrasados !== undefined && card.atrasados > 0 ? (
                  <p className="text-xs text-warning-600 mt-1 font-medium">
                    {card.atrasados} {card.atrasados === 1 ? 'paciente com atraso' : 'pacientes com atraso'}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">{card.description}</p>
                )}
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg} text-white shadow-sm`}>
                <Icon className="w-6 h-6" strokeWidth={2} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-info-50 p-5 border border-info-100">
        <div className="flex items-start space-x-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-info-500 text-white flex-shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Informações Importantes
            </h2>
            <div className="space-y-2 text-sm text-slate-700">
              <p className="flex items-start">
                <span className="w-1.5 h-1.5 bg-info-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                <span>Os indicadores do dashboard são atualizados em tempo real</span>
              </p>
              <p className="flex items-start">
                <span className="w-1.5 h-1.5 bg-info-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                <span>Clique nos cards de contato para ver a lista completa de pacientes</span>
              </p>
              <p className="flex items-start">
                <span className="w-1.5 h-1.5 bg-info-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                <span>Atendimentos de acidentes externos à Unicamp não são contabilizados nestes indicadores</span>
              </p>
              <p className="flex items-start">
                <span className="w-1.5 h-1.5 bg-info-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                <span>Use o link do WhatsApp na lista de pacientes para entrar em contato rapidamente</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <ContatoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        pacientes={modalPacientes}
        dias={modalDias}
      />
    </div>
  );
}
