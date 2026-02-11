import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Search, UserPlus, Phone } from "lucide-react";
import type { Patient } from "@/shared/types";
import { format, parse } from "date-fns";

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const fetchPatients = async () => {
    try {
      const url = search
        ? `/api/patients?search=${encodeURIComponent(search)}`
        : "/api/patients";
      const response = await fetch(url);
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneForWhatsApp = (ddd: string | null, phone: string | null) => {
    if (!phone) return null;
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanDDD = ddd?.replace(/\D/g, "") || "";
    return `55${cleanDDD}${cleanPhone}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Pacientes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gerenciar cadastro de pacientes
          </p>
        </div>
        <Link
          to="/patients/novo"
          className="inline-flex items-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 transition-all"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          <span>Novo Paciente</span>
        </Link>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Pesquisar por nome do paciente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 py-2.5 text-sm text-slate-900 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <img src="https://mocha-cdn.com/019aa1bc-ea5e-7282-8c6e-817c3f7e7440/logo-cecom.png" alt="Carregando CECOM" className="w-10 h-10 animate-spin" />
          </div>
        ) : patients.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Nenhum paciente encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    ID
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Nome
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Data de Nascimento
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Nome da Mãe
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">
                    Telefone
                  </th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => {
                  const whatsappNumber = formatPhoneForWhatsApp(
                    patient.ddd,
                    patient.telefone_celular
                  );
                  return (
                    <tr
                      key={patient.id}
                      className="odd:bg-white even:bg-slate-50 hover:bg-primary-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600 font-semibold">
                          {patient.patient_id}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <Link
                          to={`/patients/${patient.id}`}
                          className="text-primary-600 hover:text-primary-700 font-medium hover:underline"
                        >
                          {patient.nome_civil}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-slate-600 text-sm">
                        {patient.data_nascimento
                          ? format(
                              parse(patient.data_nascimento, "yyyy-MM-dd", new Date()),
                              "dd/MM/yyyy"
                            )
                          : "-"}
                      </td>
                      <td className="py-4 px-4 text-slate-600 text-sm">
                        {patient.nome_mae}
                      </td>
                      <td className="py-4 px-4">
                        {whatsappNumber ? (
                          <a
                            href={`https://wa.me/${whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-2 text-success-600 hover:text-success-700 text-sm"
                          >
                            <Phone className="w-4 h-4" />
                            <span>
                              {patient.ddd && `(${patient.ddd}) `}
                              {patient.telefone_celular}
                            </span>
                          </a>
                        ) : (
                          <span className="text-slate-400 text-sm">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
