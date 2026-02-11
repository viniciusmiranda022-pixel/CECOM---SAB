import { useState, useEffect } from "react";
import { FileText, Filter, BarChart3 } from "lucide-react";
import { useSearchParams } from "react-router";
import { format } from "date-fns";

interface ReportFilters {
  data_inicio: string;
  data_fim: string;
  hiv_positivo: boolean;
  hep_b_positivo: boolean;
  hep_c_positivo: boolean;
  hiv_caso_fonte_positivo: boolean;
  hep_b_caso_fonte_positivo: boolean;
  hep_c_caso_fonte_positivo: boolean;
  hiv_tr_caso_fonte_positivo: boolean;
  status: string;
  acidente_externo: string;
}

interface ReportResult {
  ficha_id: string;
  patient_name: string;
  data_hora_notificacao: string;
  status: string;
  hiv_0: string;
  hbsag_0: string;
  hepc_0: string;
  is_acidente_externo_unicamp: number;
}

export default function Reports() {
  const [searchParams] = useSearchParams();
  
  const [filters, setFilters] = useState<ReportFilters>({
    data_inicio: searchParams.get("data_inicio") || format(new Date(new Date().getFullYear(), 0, 1), "yyyy-MM-dd"),
    data_fim: searchParams.get("data_fim") || format(new Date(), "yyyy-MM-dd"),
    hiv_positivo: searchParams.get("hiv_positivo") === "true",
    hep_b_positivo: searchParams.get("hep_b_positivo") === "true",
    hep_c_positivo: searchParams.get("hep_c_positivo") === "true",
    hiv_caso_fonte_positivo: searchParams.get("hiv_caso_fonte_positivo") === "true",
    hep_b_caso_fonte_positivo: searchParams.get("hep_b_caso_fonte_positivo") === "true",
    hep_c_caso_fonte_positivo: searchParams.get("hep_c_caso_fonte_positivo") === "true",
    hiv_tr_caso_fonte_positivo: searchParams.get("hiv_tr_caso_fonte_positivo") === "true",
    status: searchParams.get("status") || "",
    acidente_externo: searchParams.get("acidente_externo") || "nao",
  });

  const [results, setResults] = useState<ReportResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Auto-fetch report if URL params are present
    const hasParams = searchParams.toString().length > 0;
    if (hasParams) {
      fetchReport();
    }
  }, [searchParams]);

  const handleFilterChange = (key: keyof ReportFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        params.append(key, String(value));
      });

      const response = await fetch(`/api/relatorios?${params}`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error("Error fetching report:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Relatórios</h1>
        <p className="text-sm text-slate-500 mt-1">
          Gere e exporte relatórios personalizados
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-500 text-white">
            <Filter className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">Filtros</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Data Início *
            </label>
            <input
              type="date"
              value={filters.data_inicio}
              onChange={(e) => handleFilterChange("data_inicio", e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Data Fim *
            </label>
            <input
              type="date"
              value={filters.data_fim}
              onChange={(e) => handleFilterChange("data_fim", e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="">Todos</option>
              <option value="Em acompanhamento">Em acompanhamento</option>
              <option value="Pendente de Coleta">Pendente de Coleta</option>
              <option value="Pendente resultado de exame">Pendente resultado de exame</option>
              <option value="Abandono">Abandono</option>
              <option value="Alta do Acompanhamento">Alta do Acompanhamento</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Acidente Externo à Unicamp
            </label>
            <select
              value={filters.acidente_externo}
              onChange={(e) => handleFilterChange("acidente_externo", e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="nao">Não (apenas internos)</option>
              <option value="sim">Sim (apenas externos)</option>
              <option value="todos">Todos</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Resultados de Exames do Funcionário
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hiv_positivo}
                onChange={(e) => handleFilterChange("hiv_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">HIV Reagente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hep_b_positivo}
                onChange={(e) => handleFilterChange("hep_b_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">Hepatite B Reagente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hep_c_positivo}
                onChange={(e) => handleFilterChange("hep_c_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">Hepatite C Reagente</span>
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Resultados de Exames do Caso-fonte
          </label>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hiv_tr_caso_fonte_positivo}
                onChange={(e) => handleFilterChange("hiv_tr_caso_fonte_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">HIV-TR Reagente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hiv_caso_fonte_positivo}
                onChange={(e) => handleFilterChange("hiv_caso_fonte_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">HIV Reagente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hep_b_caso_fonte_positivo}
                onChange={(e) => handleFilterChange("hep_b_caso_fonte_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">Hepatite B Reagente</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.hep_c_caso_fonte_positivo}
                onChange={(e) => handleFilterChange("hep_c_caso_fonte_positivo", e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700">Hepatite C Reagente</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={fetchReport}
            disabled={loading}
            className="inline-flex items-center rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Gerando" className="w-4 h-4 animate-spin mr-2" />
                <span>Gerando...</span>
              </>
            ) : (
              <>
                <BarChart3 className="w-4 h-4 mr-2" />
                <span>Gerar Relatório</span>
              </>
            )}
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-500 text-white">
              <FileText className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Resultados ({results.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Ficha ID
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Paciente
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Data
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    HIV
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Hep B
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Hep C
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr
                    key={index}
                    className="odd:bg-white even:bg-slate-50 hover:bg-primary-50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600 font-semibold">
                        {result.ficha_id}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-900 text-sm">{result.patient_name}</td>
                    <td className="py-4 px-4 text-slate-600 text-sm">
                      {format(new Date(result.data_hora_notificacao), "dd/MM/yyyy HH:mm")}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2 py-1 text-xs rounded-full bg-slate-100 text-slate-700 font-medium">
                        {result.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <span className={result.hiv_0 === "Reagente" ? "text-danger-600 font-semibold" : "text-slate-600"}>
                        {result.hiv_0 || "-"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <span className={result.hbsag_0 === "Reagente" ? "text-danger-600 font-semibold" : "text-slate-600"}>
                        {result.hbsag_0 || "-"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <span className={result.hepc_0 === "Reagente" ? "text-danger-600 font-semibold" : "text-slate-600"}>
                        {result.hepc_0 || "-"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
