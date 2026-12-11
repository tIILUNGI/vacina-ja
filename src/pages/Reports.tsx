import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  FileText,
  Download,
  Calendar,
  Users,
  Trash2,
  TrendingUp,
  ChevronRight,
  Printer,
  Syringe,
  Package,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { localStorageService, Vaccination } from '../utils/localStorage';
import { apiFetch, isOffline } from '../utils/api';

interface Stats {
  dosesHoje: number;
  pacientesHoje: number;
  frascosAbertos: number;
  alertasPendentes: number;
  totalDosesDisponiveis: number;
}

const EMPTY_STATS: Stats = {
  dosesHoje: 0,
  pacientesHoje: 0,
  frascosAbertos: 0,
  alertasPendentes: 0,
  totalDosesDisponiveis: 0,
};

const reportTypes = [
  { id: 'diario', title: 'Registo Diário', desc: 'Equivalente ao livro diário do MINSA. Doses por vacina e grupo.', icon: FileText },
  { id: 'mensal', title: 'Consolidado Mensal', desc: 'Totais automáticos do mês para reporte oficial.', icon: BarChart3 },
  { id: 'paciente', title: 'Histórico por Paciente', desc: 'Cartão de vacinação digital completo.', icon: Users },
  { id: 'desperdicio', title: 'Relatório de Saídas', desc: 'Registo de doses perdidas, quebras ou frascos expirados.', icon: Trash2 },
  { id: 'cobertura', title: 'Cobertura Vacinal', desc: 'Cobertura por grupo-alvo a partir dos registos reais.', icon: TrendingUp },
];

function formatDate(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleDateString('pt-AO');
}

export default function Reports() {
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [daily, setDaily] = useState<any[]>([]);
  const [monthly, setMonthly] = useState<any[]>([]);
  const [waste, setWaste] = useState<any[]>([]);
  const [coverage, setCoverage] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [patientHistory, setPatientHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadStats = async () => {
    const res = await apiFetch('/api/dashboard/stats');
    if (res.ok) {
      setStats(await res.json());
      return;
    }
    if (isOffline()) {
      const local = localStorageService.stats();
      setStats({
        ...EMPTY_STATS,
        dosesHoje: local.todayVaccinations || 0,
        pacientesHoje: local.todayVaccinations || 0,
        totalDosesDisponiveis: local.totalStock || 0,
      });
    } else {
      const err = await res.json().catch(() => ({}));
      setLoadError((err as any).error || 'Erro ao carregar estatísticas.');
    }
  };

  const loadPatients = async () => {
    const res = await apiFetch('/api/pacientes');
    if (res.ok) {
      setPatients(await res.json());
    } else if (isOffline()) {
      setPatients(localStorageService.patients.getAll());
    } else {
      const err = await res.json().catch(() => ({}));
      setLoadError((err as any).error || 'Erro ao carregar pacientes para os relatórios.');
    }
  };

  const loadReportData = async (report: string) => {
    setLoading(true);
    setLoadError('');
    try {
      await loadStats();

      if (report === 'diario') {
        const res = await apiFetch('/api/reports/daily');
        if (res.ok) setDaily(await res.json());
        else if (isOffline()) {
          const today = new Date().toISOString().split('T')[0];
          const local = localStorageService.vaccinations.getAll().filter((v: Vaccination) =>
            v.data_vacinação && v.data_vacinação.startsWith(today)
          );
          setDaily(local.map((v: Vaccination) => ({
            id: v.id,
            data_administracao: today,
            hora_administracao: v.data_vacinação?.slice(11, 19),
            paciente_nome: localStorageService.patients.getById(v.patient_id)?.nome,
            numero_identificacao: localStorageService.patients.getById(v.patient_id)?.numero_identificacao,
            vacina_nome: v.vaccine_name,
            enfermeiro_nome: '',
          })));
        } else {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao carregar o registo diário.');
        }
      }

      if (report === 'mensal') {
        const res = await apiFetch('/api/reports/monthly');
        if (res.ok) setMonthly(await res.json());
        else if (isOffline()) {
          const now = new Date();
          const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
          const local = localStorageService.vaccinations.getAll().filter((v: Vaccination) =>
            v.data_vacinação && v.data_vacinação.startsWith(monthStart)
          );
          setMonthly(local.map((v: Vaccination) => ({
            id: v.id,
            data_administracao: v.data_vacinação?.slice(0, 10),
            paciente_nome: localStorageService.patients.getById(v.patient_id)?.nome,
            numero_identificacao: localStorageService.patients.getById(v.patient_id)?.numero_identificacao,
            vacina_nome: v.vaccine_name,
            enfermeiro_nome: '',
          })));
        } else {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao carregar o consolidado mensal.');
        }
      }

      if (report === 'desperdicio') {
        const res = await apiFetch('/api/reports/waste');
        if (res.ok) setWaste(await res.json());
        else if (!isOffline()) {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao carregar as saídas.');
        }
      }

      if (report === 'cobertura') {
        const res = await apiFetch('/api/reports/coverage');
        if (res.ok) setCoverage(await res.json());
        else if (!isOffline()) {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao carregar a cobertura.');
        }
      }

      if (report === 'paciente') {
        await loadPatients();
        if (selectedPatientId) await loadPatientHistory(selectedPatientId);
      }
    } catch (error) {
      console.error('Report load error:', error);
      setLoadError('Erro de comunicação ao carregar o relatório.');
    } finally {
      setLoading(false);
    }
  };

  const loadPatientHistory = async (patientId: number) => {
    setSelectedPatientId(patientId);
    const res = await apiFetch(`/api/reports/patient-history/${patientId}`);
    if (res.ok) {
      setPatientHistory(await res.json());
    } else if (isOffline()) {
      const local = localStorageService.vaccinations.getByPatientId(patientId);
      setPatientHistory(local.map((v: Vaccination) => ({
        id: v.id,
        data_administracao: v.data_vacinação,
        vacina_nome: v.vaccine_name,
        numero_dose: v.dose_number,
        enfermeiro_nome: '',
        observacoes: v.observacoes,
      })));
    } else {
      setPatientHistory([]);
    }
  };

  useEffect(() => {
    loadStats();
    loadPatients();
  }, []);

  useEffect(() => {
    if (activeReport) loadReportData(activeReport);
  }, [activeReport]);

  const handlePrint = () => window.print();

  const handleExportPDF = async () => {
    if (!activeReport) return;
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();

    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('VACINA JÁÁ - ANGOLA', 105, 19, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`RELATÓRIO: ${reportTypes.find(r => r.id === activeReport)?.title.toUpperCase()}`, 105, 29, { align: 'center' });

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-AO')}`, 15, 50);
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 55, 195, 55);

    let y = 65;
    const line = (text: string, size = 9) => {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.setFontSize(size);
      doc.text(text, 15, y);
      y += 6;
    };

    if (activeReport === 'diario') {
      line(`Doses administradas hoje: ${daily.length}`, 12);
      line(`Pacientes atendidos hoje: ${stats.pacientesHoje}`, 12);
      line(`Stock total disponível: ${stats.totalDosesDisponiveis} doses`, 12);
      y += 3;
      line('Data | Paciente | BI | Vacina | Enfermeiro');
      daily.forEach((r) => line(`${formatDate(r.data_administracao)} ${r.hora_administracao || ''} | ${r.paciente_nome || '—'} | ${r.numero_identificacao || '—'} | ${r.vacina_nome || '—'} | ${r.enfermeiro_nome || '—'}`));
    } else if (activeReport === 'mensal') {
      line(`Doses administradas não mês: ${monthly.length}`, 12);
      y += 3;
      line('Data | Paciente | Vacina | Enfermeiro');
      monthly.forEach((r) => line(`${formatDate(r.data_administracao)} | ${r.paciente_nome || '—'} | ${r.vacina_nome || '—'} | ${r.enfermeiro_nome || '—'}`));
    } else if (activeReport === 'desperdicio') {
      line(`Registos de saída: ${waste.length}`, 12);
      line(`Total de doses perdidas: ${waste.reduce((s, w) => s + Number(w.doses_desperdicadas || 0), 0)}`, 12);
      y += 3;
      line('Data | Vacina | Lote | Doses | Motivo');
      waste.forEach((w) => line(`${formatDate(w.data_registo)} | ${w.vacina_nome || '—'} | ${w.lote || '—'} | ${w.doses_desperdicadas} | ${w.motivo || '—'}`));
    } else if (activeReport === 'cobertura') {
      line('Grupo | Vacinados | Total pacientes | Doses', 11);
      coverage.forEach((c) => line(`${c.grupo_alvo || 'geral'} | ${c.total_vacinados} | ${c.total_pacientes} | ${c.total_doses}`));
    } else if (activeReport === 'paciente') {
      const p = patients.find((x) => x.id === selectedPatientId);
      line(`Paciente: ${p?.nome || '—'}`, 12);
      line(`BI: ${p?.numero_identificacao || '—'}`, 10);
      y += 3;
      line('Data | Vacina | Dose | Enfermeiro');
      patientHistory.forEach((h) => line(`${formatDate(h.data_administracao)} | ${h.vacina_nome || '—'} | ${h.numero_dose || '—'} | ${h.enfermeiro_nome || '—'}`));
    }

    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text('Documento gerado automaticamente pelo sistema Vacina Jáá.', 105, 290, { align: 'center' });
    doc.save(`relatorio_${activeReport}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const activeTitle = reportTypes.find(r => r.id === activeReport)?.title;

  return (
    <div className="page-content">
      {loadError && (
        <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{loadError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((report) => (
          <motion.button
            key={report.id}
            whileHover={{ y: -4 }}
            onClick={() => setActiveReport(report.id)}
            className="action-card text-left"
          >
            <div className="action-icon">
              <report.icon size={20} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-800 text-sm group-hover:text-brand-primary transition-colors">{report.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{report.desc}</p>
              <div className="flex items-center gap-1 text-brand-primary font-semibold text-xs mt-3">
                Gerar Agora <ChevronRight size={14} />
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {activeReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card print:shadow-none"
        >
          <div className="card-header">
            <div className="flex items-center gap-4">
              <div className="action-icon w-12 h-12">
                <Calendar size={20} />
              </div>
              <div>
                <h2 className="section-title">{activeTitle}</h2>
                <p className="page-subtitle">
                  {activeReport === 'diario' && `Hoje · ${new Date().toLocaleDateString('pt-AO')}`}
                  {activeReport === 'mensal' && new Date().toLocaleDateString('pt-AO', { month: 'long', year: 'numeric' })}
                  {activeReport === 'cobertura' && 'Dados reais do sistema'}
                  {activeReport === 'desperdicio' && 'Registos de saídas'}
                  {activeReport === 'paciente' && 'Seleccione um paciente'}
                </p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button onClick={() => loadReportData(activeReport)} disabled={loading} className="btn-secondary flex-1 md:flex-none">
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Actualizar
              </button>
              <button onClick={handlePrint} className="btn-secondary flex-1 md:flex-none">
                <Printer size={18} /> Imprimir
              </button>
              <button onClick={handleExportPDF} className="btn-primary flex-1 md:flex-none">
                <Download size={18} /> Exportar PDF
              </button>
            </div>
          </div>

          {activeReport === 'diario' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SummaryCard icon={Syringe} value={daily.length} label="Doses Administradas Hoje" />
                <SummaryCard icon={Users} value={stats.pacientesHoje} label="Pacientes Vacinados Hoje" />
                <SummaryCard icon={Package} value={stats.totalDosesDisponiveis} label="Doses em Stock" />
              </div>
              <DataTable
                empty="Nenhuma vacinação registada hoje."
                rows={daily}
                columns={[
                  { label: 'Hora', render: (r) => r.hora_administracao || '—' },
                  { label: 'Paciente', render: (r) => r.paciente_nome || '—' },
                  { label: 'BI', render: (r) => r.numero_identificacao || '—' },
                  { label: 'Vacina', render: (r) => r.vacina_nome || '—' },
                  { label: 'Enfermeiro', render: (r) => r.enfermeiro_nome || '—' },
                ]}
              />
            </div>
          )}

          {activeReport === 'mensal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SummaryCard icon={Syringe} value={monthly.length} label="Doses não Mês" />
                <SummaryCard icon={Users} value={new Set(monthly.map(r => r.paciente_id)).size} label="Pacientes não Mês" />
                <SummaryCard icon={Package} value={stats.totalDosesDisponiveis} label="Doses em Stock" />
              </div>
              <DataTable
                empty="Sem registos este mês."
                rows={monthly}
                columns={[
                  { label: 'Data', render: (r) => formatDate(r.data_administracao) },
                  { label: 'Paciente', render: (r) => r.paciente_nome || '—' },
                  { label: 'BI', render: (r) => r.numero_identificacao || '—' },
                  { label: 'Vacina', render: (r) => r.vacina_nome || '—' },
                  { label: 'Enfermeiro', render: (r) => r.enfermeiro_nome || '—' },
                ]}
              />
            </div>
          )}

          {activeReport === 'desperdicio' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SummaryCard icon={Trash2} value={waste.reduce((s, w) => s + Number(w.doses_desperdicadas || 0), 0)} label="Doses Perdidas" />
                <SummaryCard icon={FileText} value={waste.length} label="Registos de Saída" />
              </div>
              <DataTable
                empty="Nenhum registo de desperdício."
                rows={waste}
                columns={[
                  { label: 'Data', render: (r) => formatDate(r.data_registo) },
                  { label: 'Vacina', render: (r) => r.vacina_nome || '—' },
                  { label: 'Lote', render: (r) => r.lote || '—' },
                  { label: 'Doses', render: (r) => <span className="font-semibold text-rose-600">{r.doses_desperdicadas}</span> },
                  { label: 'Motivo', render: (r) => r.motivo || '—' },
                ]}
              />
            </div>
          )}

          {activeReport === 'cobertura' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SummaryCard icon={Users} value={coverage.reduce((s, c) => s + Number(c.total_vacinados || 0), 0)} label="Pacientes Vacinados" />
                <SummaryCard icon={Syringe} value={coverage.reduce((s, c) => s + Number(c.total_doses || 0), 0)} label="Doses Administradas" />
                <SummaryCard icon={TrendingUp} value={coverage.length} label="Grupos com Registos" />
              </div>
              <DataTable
                empty="Sem dados de cobertura."
                rows={coverage}
                columns={[
                  { label: 'Grupo-alvo', render: (r) => r.grupo_alvo || 'geral' },
                  { label: 'Vacinados', render: (r) => r.total_vacinados },
                  { label: 'Total pacientes', render: (r) => r.total_pacientes },
                  { label: 'Doses', render: (r) => r.total_doses },
                  {
                    label: 'Cobertura',
                    render: (r) => {
                      const total = Number(r.total_pacientes || 0);
                      const pct = total > 0 ? (Number(r.total_vacinados || 0) / total) * 100 : 0;
                      return `${pct.toFixed(1)}%`;
                    }
                  },
                ]}
              />
            </div>
          )}

          {activeReport === 'paciente' && (
            <div className="space-y-4">
              <div className="max-w-md">
                <label className="form-label">Paciente</label>
                <select
                  className="input-field"
                  value={selectedPatientId ?? ''}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (id) loadPatientHistory(id);
                    else { setSelectedPatientId(null); setPatientHistory([]); }
                  }}
                >
                  <option value="">Seleccione um paciente...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome} {p.numero_identificacao ? `· ${p.numero_identificacao}` : ''}</option>
                  ))}
                </select>
              </div>
              <DataTable
                empty={selectedPatientId ? 'Sem vacinações registadas para este paciente.' : 'Seleccione um paciente para ver o histórico.'}
                rows={patientHistory}
                columns={[
                  { label: 'Data', render: (r) => formatDate(r.data_administracao) },
                  { label: 'Vacina', render: (r) => r.vacina_nome || '—' },
                  { label: 'Dose', render: (r) => r.numero_dose || '—' },
                  { label: 'Enfermeiro', render: (r) => r.enfermeiro_nome || '—' },
                  { label: 'Observações', render: (r) => r.observacoes || '—' },
                ]}
              />
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

function SummaryCard({ icon: Icon, value, label }: { icon: React.ComponentType<{ size?: number; className?: string }>; value: number; label: string }) {
  return (
    <div className="card">
      <Icon size={24} className="text-brand-primary mb-3" />
      <p className="text-3xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 font-medium mt-1">{label}</p>
    </div>
  );
}

function DataTable({ rows, columns, empty }: {
  rows: any[];
  columns: Array<{ label: string; render: (row: any) => React.ReactNode }>;
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="bg-slate-50 rounded-lg border border-dashed border-slate-200 p-10 text-center text-slate-400 text-sm">
        {empty}
      </div>
    );
  }

  return (
    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="table-corporate">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.label}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id ?? i}>
                {columns.map((c) => <td key={c.label}>{c.render(row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
