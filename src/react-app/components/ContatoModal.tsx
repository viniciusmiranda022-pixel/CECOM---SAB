import { X, Phone, AlertCircle } from "lucide-react";
import { format, parse, differenceInDays } from "date-fns";
import type { PacienteContato } from "@/shared/types";

interface ContatoModalProps {
  isOpen: boolean;
  onClose: () => void;
  pacientes: PacienteContato[];
  dias: string;
}

export default function ContatoModal({ isOpen, onClose, pacientes, dias }: ContatoModalProps) {
  if (!isOpen) return null;

  const formatPhoneForWhatsApp = (ddd: string | null, phone: string | null) => {
    if (!phone) return null;
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanDDD = ddd?.replace(/\D/g, "") || "";
    return `55${cleanDDD}${cleanPhone}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-primary-50 to-accent-50">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Pacientes para Contato
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">Janela de {dias} dias</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {pacientes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">Nenhum paciente pendente de contato</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pacientes.map((paciente) => {
                const whatsappNumber = formatPhoneForWhatsApp(
                  paciente.ddd,
                  paciente.telefone_celular
                );
                
                // Calcular atraso
                const notificationDate = new Date(paciente.data_hora_notificacao);
                const today = new Date();
                const diasAtraso = differenceInDays(today, notificationDate);
                const diasEsperados = parseInt(dias, 10);
                const atraso = diasAtraso - diasEsperados;
                
                return (
                  <div
                    key={paciente.ficha_id}
                    className="bg-slate-50 rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow"
                  >
                    {atraso > 0 && (
                      <div className="mb-3 flex items-center space-x-2 text-warning-700 bg-warning-50 px-3 py-2 rounded-lg border border-warning-200">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-semibold">
                          Atraso: {atraso} dias além da janela esperada
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-500">Nome Completo</p>
                        <p className="font-semibold text-slate-900 text-sm">{paciente.nome_civil}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Nome da Mãe</p>
                        <p className="font-medium text-slate-900 text-sm">{paciente.nome_mae}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Data de Nascimento</p>
                        <p className="font-medium text-slate-900 text-sm">
                          {format(
                            parse(paciente.data_nascimento, "yyyy-MM-dd", new Date()),
                            "dd/MM/yyyy"
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Telefone</p>
                        {whatsappNumber ? (
                          <a
                            href={`https://wa.me/${whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-2 text-success-600 hover:text-success-700 font-medium text-sm"
                          >
                            <Phone className="w-4 h-4" />
                            <span>
                              {paciente.ddd && `(${paciente.ddd}) `}
                              {paciente.telefone_celular}
                            </span>
                          </a>
                        ) : (
                          <span className="text-slate-400 text-sm">Sem telefone</span>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Ficha ID</p>
                        <span className="inline-flex items-center rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-mono text-primary-700 font-semibold">
                          {paciente.ficha_id}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Data Notificação</p>
                        <p className="font-medium text-slate-900 text-sm">
                          {format(
                            new Date(paciente.data_hora_notificacao),
                            "dd/MM/yyyy HH:mm"
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end p-6 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="inline-flex items-center rounded-lg bg-slate-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 transition-all"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
