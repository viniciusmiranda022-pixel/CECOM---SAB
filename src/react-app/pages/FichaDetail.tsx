import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Printer, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import type { Ficha } from "@/shared/types";

export default function FichaDetail() {
  const { id } = useParams();
  const [ficha, setFicha] = useState<Ficha | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchFicha();
    }
  }, [id]);

  const fetchFicha = async () => {
    try {
      const response = await fetch(`/api/fichas/${id}`);
      const data = await response.json();
      setFicha(data);
    } catch (error) {
      console.error("Error fetching ficha:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatExamResult = (result: string | null) => {
    if (!result) return "-";
    return result;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Em acompanhamento":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Pendente de Coleta":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "Abandono":
        return "bg-red-100 text-red-800 border-red-300";
      case "Alta do Acompanhamento":
        return "bg-green-100 text-green-800 border-green-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  if (!ficha) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Ficha não encontrada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start print:hidden">
        <div>
          <Link
            to={`/patients/${ficha.patient_id}`}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Voltar ao Paciente
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Ficha de Atendimento #{ficha.ficha_id}
          </h1>
          <p className="text-gray-600 mt-1">
            {new Date(ficha.data_hora_notificacao).toLocaleString('pt-BR')}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to={`/fichas/${id}/editar`}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Editar Ficha
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </button>
        </div>
      </div>

      <div className="hidden print:block mb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">CECOM - Centro de Saúde da Comunidade</h1>
          <h2 className="text-xl font-semibold text-gray-800 mt-2">Ficha de Atendimento de Acidente Biológico</h2>
          <p className="text-sm text-gray-600 mt-1">Ficha #{ficha.ficha_id}</p>
        </div>
      </div>

      <div className={`inline-block px-4 py-2 rounded-lg font-semibold border-2 ${getStatusColor(ficha.status)}`}>
        {ficha.status}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 print:shadow-none print:border print:border-gray-300">
        <h2 className="text-xl font-bold text-gray-900 mb-4 print:text-lg">Dados Gerais</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-3 print:gap-3 print:text-sm">
          <div>
            <p className="text-sm text-gray-600 print:text-xs">Data/Hora Notificação</p>
            <p className="text-base font-medium text-gray-900 print:text-sm">
              {new Date(ficha.data_hora_notificacao).toLocaleString('pt-BR')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 print:text-xs">Acidente Externo à Unicamp</p>
            <p className="text-base font-medium text-gray-900 print:text-sm">
              {ficha.is_acidente_externo_unicamp ? "Sim" : "Não"}
            </p>
          </div>
        </div>
      </div>

      {ficha.data_hora_acidente && (
        <div className="bg-white rounded-xl shadow-lg p-6 print:shadow-none print:border print:border-gray-300 print:break-inside-avoid">
          <h2 className="text-xl font-bold text-gray-900 mb-4 print:text-lg">Dados do Acidente</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-3 print:gap-3 print:text-sm">
            <div>
              <p className="text-sm text-gray-600 print:text-xs">Data/Hora do Acidente</p>
              <p className="text-base font-medium text-gray-900 print:text-sm">
                {new Date(ficha.data_hora_acidente).toLocaleString('pt-BR')}
              </p>
            </div>
            {ficha.instituicao && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Instituição</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.instituicao === "Outro" ? ficha.instituicao_outro : ficha.instituicao}
                </p>
              </div>
            )}
            {ficha.local_acidente && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Local do Acidente</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.local_acidente === "Outro" ? ficha.local_acidente_outro : ficha.local_acidente}
                </p>
              </div>
            )}
            {ficha.tipo_exposicao && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Tipo de Exposição</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.tipo_exposicao === "Outro" ? ficha.tipo_exposicao_outro : ficha.tipo_exposicao}
                </p>
              </div>
            )}
            {ficha.circunstancia_acidente && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Circunstância</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.circunstancia_acidente}
                </p>
              </div>
            )}
            {ficha.agente_causador && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Agente Causador</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.agente_causador}
                </p>
              </div>
            )}
          </div>
          {ficha.descricao_ocorrencia && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 print:text-xs">Descrição da Ocorrência</p>
              <p className="text-base text-gray-900 print:text-sm mt-1">
                {ficha.descricao_ocorrencia}
              </p>
            </div>
          )}
        </div>
      )}

      {ficha.caso_fonte_conhecida && (
        <div className="bg-white rounded-xl shadow-lg p-6 print:shadow-none print:border print:border-gray-300 print:break-inside-avoid">
          <h2 className="text-xl font-bold text-gray-900 mb-4 print:text-lg">Dados do Caso-fonte</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-3 print:gap-3 print:text-sm">
            <div>
              <p className="text-sm text-gray-600 print:text-xs">Caso-fonte Conhecida</p>
              <p className="text-base font-medium text-gray-900 print:text-sm">
                {ficha.caso_fonte_conhecida}
              </p>
            </div>
            {ficha.nome_caso_fonte && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Nome do Caso-fonte</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.nome_caso_fonte}
                </p>
              </div>
            )}
            {ficha.janela_imunologica && (
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Janela Imunológica</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {ficha.janela_imunologica}
                </p>
              </div>
            )}
          </div>
          {ficha.caso_fonte_data_exame && (
            <div className="mt-4">
              <h3 className="text-md font-semibold text-gray-800 mb-2 print:text-sm">Exames do Caso-fonte</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3 print:text-sm">
                <div>
                  <p className="text-sm text-gray-600 print:text-xs">Data Exame</p>
                  <p className="text-base font-medium text-gray-900 print:text-sm">
                    {format(new Date(ficha.caso_fonte_data_exame), "dd/MM/yyyy")}
                  </p>
                </div>
                {ficha.caso_fonte_hiv && (
                  <div>
                    <p className="text-sm text-gray-600 print:text-xs">HIV</p>
                    <p className={`text-base font-medium print:text-sm ${ficha.caso_fonte_hiv === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                      {ficha.caso_fonte_hiv}
                    </p>
                  </div>
                )}
                {ficha.caso_fonte_hbsag && (
                  <div>
                    <p className="text-sm text-gray-600 print:text-xs">HbsAg</p>
                    <p className={`text-base font-medium print:text-sm ${ficha.caso_fonte_hbsag === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                      {ficha.caso_fonte_hbsag}
                    </p>
                  </div>
                )}
                {ficha.caso_fonte_hepc && (
                  <div>
                    <p className="text-sm text-gray-600 print:text-xs">HepC</p>
                    <p className={`text-base font-medium print:text-sm ${ficha.caso_fonte_hepc === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                      {ficha.caso_fonte_hepc}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6 print:shadow-none print:border print:border-gray-300 print:break-inside-avoid">
        <h2 className="text-xl font-bold text-gray-900 mb-4 print:text-lg">Exames do Acidentado</h2>
        
        {ficha.data_exame_0 && (
          <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-800 mb-3 print:text-sm">Linha Base (Dia 0)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3 print:text-sm">
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Data</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {format(new Date(ficha.data_exame_0), "dd/MM/yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HIV</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hiv_0 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hiv_0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HbsAg</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hbsag_0 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hbsag_0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HepC</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hepc_0 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hepc_0)}
                </p>
              </div>
            </div>
          </div>
        )}

        {ficha.data_exame_30 && (
          <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-800 mb-3 print:text-sm">30 Dias</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3 print:text-sm">
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Data</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {format(new Date(ficha.data_exame_30), "dd/MM/yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HIV</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hiv_30 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hiv_30)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HbsAg</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hbsag_30 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hbsag_30)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HepC</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hepc_30 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hepc_30)}
                </p>
              </div>
            </div>
          </div>
        )}

        {ficha.data_exame_90 && (
          <div className="mb-6">
            <h3 className="text-md font-semibold text-gray-800 mb-3 print:text-sm">90 Dias</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3 print:text-sm">
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Data</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {format(new Date(ficha.data_exame_90), "dd/MM/yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HIV</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hiv_90 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hiv_90)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HbsAg</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hbsag_90 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hbsag_90)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HepC</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hepc_90 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hepc_90)}
                </p>
              </div>
            </div>
          </div>
        )}

        {ficha.data_exame_180 && (
          <div>
            <h3 className="text-md font-semibold text-gray-800 mb-3 print:text-sm">180 Dias</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3 print:text-sm">
              <div>
                <p className="text-sm text-gray-600 print:text-xs">Data</p>
                <p className="text-base font-medium text-gray-900 print:text-sm">
                  {format(new Date(ficha.data_exame_180), "dd/MM/yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HIV</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hiv_180 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hiv_180)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HbsAg</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hbsag_180 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hbsag_180)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 print:text-xs">HepC</p>
                <p className={`text-base font-medium print:text-sm ${ficha.hepc_180 === 'Reagente' ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatExamResult(ficha.hepc_180)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {ficha.outras_observacoes && (
        <div className="bg-white rounded-xl shadow-lg p-6 print:shadow-none print:border print:border-gray-300 print:break-inside-avoid">
          <h2 className="text-xl font-bold text-gray-900 mb-4 print:text-lg">Outras Observações</h2>
          <p className="text-base text-gray-900 print:text-sm whitespace-pre-wrap">
            {ficha.outras_observacoes}
          </p>
        </div>
      )}

      <style>{`
        @media print {
          body {
            background: white;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:border {
            border: 1px solid #e5e7eb;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
