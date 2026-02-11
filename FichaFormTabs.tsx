import { X, Check } from "lucide-react";

interface Tab {
  id: string;
  label: string;
}

const tabs: Tab[] = [
  { id: "dados_gerais", label: "Dados Gerais" },
  { id: "dados_acidente", label: "Dados do Acidente" },
  { id: "caso_fonte", label: "Caso-fonte" },
  { id: "situacao_vacinal", label: "Situação Vacinal" },
  { id: "conduta", label: "Conduta" },
  { id: "exames", label: "Exames" },
  { id: "tarv", label: "TARV" },
  { id: "dados_complementares", label: "Dados Complementares" },
  { id: "outras_observacoes", label: "Outras Observações" },
];

interface FichaFormTabsProps {
  activeTab: string;
  tabValidation?: Record<string, boolean>;
}

export default function FichaFormTabs({ activeTab, tabValidation = {} }: FichaFormTabsProps) {
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);

  return (
    <div className="border-b border-slate-200 bg-white rounded-t-2xl">
      <div className="flex overflow-x-auto">
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const isVisited = index < activeIndex;
          const hasError = tabValidation[tab.id] === false;
          
          return (
            <div
              key={tab.id}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors flex items-center space-x-2 ${
                isActive
                  ? "border-b-2 border-primary-600 text-primary-700 bg-primary-50"
                  : hasError
                  ? "text-danger-700 bg-danger-50"
                  : isVisited
                  ? "text-success-700 bg-success-50"
                  : "text-slate-400 bg-slate-50"
              }`}
            >
              <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
                isActive
                  ? "bg-primary-600 text-white"
                  : hasError
                  ? "bg-danger-600 text-white"
                  : isVisited
                  ? "bg-success-600 text-white"
                  : "bg-slate-300 text-slate-600"
              }`}>
                {hasError ? (
                  <X className="w-4 h-4" />
                ) : isVisited ? (
                  <Check className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </span>
              <span>{tab.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
