import React, { useEffect, useState } from 'react';
import {
  Syringe,
  Users,
  Package,
  Bell,
  AlertCircle,
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import { localStorageService, StockItem, Vaccination, Patient } from '../utils/localStorage';
import { apiFetch, isOffline } from '../utils/api';

interface Stats {
  dosesHoje: number;
  pacientesHoje: number;
  frascosAbertos: number;
  alertasPendentes: number;
  totalDosesDisponiveis: number;
}

interface DashboardStock {
  id: number;
  nome: string;
  quantidade: number;
}

interface RecentDose {
  id: number;
  paciente_id: number;
  paciente_nome: string;
  vacina_nome: string;
  numero_dose: number;
  hora: string;
}

export default function Dashboard({ onNavigate }: { onNavigate: (page: any, patientId?: number) => void }) {
  const [stats, setStats] = useState<Stats>({ dosesHoje: 0, pacientesHoje: 0, frascosAbertos: 0, alertasPendentes: 0, totalDosesDisponiveis: 0 });
  const [stock, setStock] = useState<DashboardStock[]>([]);
  const [recentVaccinations, setRecentVaccinations] = useState<RecentDose[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    fetchData();
    // Actualiza automaticamente a cada 60 segundos (sem depender de texto fixo).
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      let serverStats: Stats | null = null;

      const statsRes = await apiFetch('/api/dashboard/stats');
      if (statsRes.ok) {
        serverStats = await statsRes.json();
        setStats(serverStats as Stats);
      } else if (!isOffline()) {
        const err = await statsRes.json().catch(() => ({}));
        setLoadError((err as any).error || 'Erro ao carregar estatisticas do servidor.');
      }

      // Stock: servidor (backend) ou cache local (apenas modo offline).
      const stockRes = await apiFetch('/api/stock');
      if (stockRes.ok) {
        const data = await stockRes.json();
        const mapped: DashboardStock[] = (Array.isArray(data) ? data : []).map((s: any) => ({
          id: Number(s.vacina_id ?? s.id),
          nome: s.vacina_nome ?? s.nome ?? 'Vacina',
          quantidade: Number(s.total_doses ?? s.quantidade ?? 0),
        }));
        setStock(mapped);
      } else if (isOffline()) {
        const local = localStorageService.stock.getAll();
        setStock(local.map((s: StockItem) => ({ id: s.id, nome: s.nome, quantidade: s.quantidade })));
      } else {
        const err = await stockRes.json().catch(() => ({}));
        setLoadError(prev => prev || (err as any).error || 'Erro ao carregar o stock do servidor.');
      }

      // Vacinacoes de hoje: servidor (backend) ou cache local (apenas modo offline).
      const recentRes = await apiFetch('/api/dashboard/recent');
      if (recentRes.ok) {
        const data = await recentRes.json();
        const mapped: RecentDose[] = (Array.isArray(data) ? data : []).map((r: any) => ({
          id: Number(r.id),
          paciente_id: Number(r.paciente_id),
          paciente_nome: r.paciente_nome || `Paciente #${r.paciente_id}`,
          vacina_nome: r.vacina_nome || 'Vacina',
          numero_dose: Number(r.numero_dose || 1),
          hora: r.hora_administracao || '',
        }));
        setRecentVaccinations(mapped);
      } else if (isOffline()) {
        const allVaccinations = localStorageService.vaccinations.getAll();
        const allPatients = localStorageService.patients.getAll();
        const today = new Date().toISOString().split('T')[0];
        const todayVaccinations = allVaccinations.filter((v: Vaccination) =>
          v.data_vacinação && v.data_vacinação.startsWith(today)
        );
        const mapped: RecentDose[] = todayVaccinations.slice(0, 10).map((v: Vaccination) => {
          const patient = allPatients.find((p: Patient) => p.id === v.patient_id);
          return {
            id: v.id,
            paciente_id: v.patient_id,
            paciente_nome: patient?.nome || `Paciente #${v.patient_id}`,
            vacina_nome: v.vaccine_name,
            numero_dose: v.dose_number,
            hora: v.data_vacinação ? new Date(v.data_vacinação).toLocaleTimeString('pt-AO') : '',
          };
        });
        setRecentVaccinations(mapped);

        if (!serverStats) {
          const uniquePatientIds = [...new Set(todayVaccinations.map((v: Vaccination) => v.patient_id))];
          const localStock = localStorageService.stock.getAll();
          setStats({
            dosesHoje: todayVaccinations.length,
            pacientesHoje: uniquePatientIds.length,
            frascosAbertos: 0,
            alertasPendentes: localStock.filter((item: StockItem) => item.quantidade < 20).length,
            totalDosesDisponiveis: localStock.reduce((sum: number, item: StockItem) => sum + item.quantidade, 0),
          });
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (isOffline()) {
        const localStock = localStorageService.stock.getAll();
        setStock(localStock.map((s: StockItem) => ({ id: s.id, nome: s.nome, quantidade: s.quantidade })));
      } else {
        setLoadError('Erro de comunicacao ao carregar o painel.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-white rounded-lg border border-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-80 bg-white rounded-lg border border-slate-200" />
          <div className="h-80 bg-white rounded-lg border border-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      {loadError && (
        <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{loadError}</span>
        </div>
      )}

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Doses Hoje" value={stats.dosesHoje} icon={Syringe} variant="primary" delay={0} />
        <StatCard title="Pacientes Vacinados" value={stats.pacientesHoje} icon={Users} variant="success" delay={0.05} />
        <StatCard title="Stock Total (Doses)" value={stats.totalDosesDisponiveis} icon={Package} variant="warning" delay={0.1} />
        <StatCard title="Alertas / Stock Baixo" value={stats.alertasPendentes} icon={Bell} variant="danger" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Vacinações de hoje */}
          <div className="card">
            <div className="card-header">
              <h2 className="section-title">Vacinações de Hoje</h2>
              <span className="badge badge-primary">{recentVaccinations.length} doses</span>
            </div>

            {recentVaccinations.length === 0 ? (
              <div className="flex items-center justify-center py-10 text-slate-400 flex-col gap-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <Syringe size={28} className="opacity-30" />
                <p className="text-sm">Nenhuma vacinação registada hoje</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentVaccinations.map((vaccination) => (
                  <motion.div
                    key={vaccination.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-md hover:border-brand-primary/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-brand-primary rounded-md flex items-center justify-center text-white">
                        <Syringe size={18} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800 text-sm">{vaccination.paciente_nome}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-brand-primary font-medium">{vaccination.vacina_nome}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-xs text-slate-500">Dose {vaccination.numero_dose}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">{vaccination.hora}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Ações rápidas */}
          <div className="card">
            <div className="card-header">
              <h2 className="section-title">Ações Rápidas</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button onClick={() => onNavigate('patients')} className="action-card">
                <div className="action-icon"><UserPlusIcon size={20} /></div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Novo Paciente</p>
                  <p className="text-xs text-slate-500">Cadastrar paciente</p>
                </div>
              </button>
              <button onClick={() => onNavigate('vaccinate')} className="action-card">
                <div className="action-icon"><Syringe size={20} /></div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Vacinar</p>
                  <p className="text-xs text-slate-500">Registar vacinação</p>
                </div>
              </button>
              <button onClick={() => onNavigate('stock')} className="action-card">
                <div className="action-icon"><Plus size={20} /></div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Entrada Stock</p>
                  <p className="text-xs text-slate-500">Adicionar vacinas</p>
                </div>
              </button>
              <button onClick={() => onNavigate('stock')} className="action-card">
                <div className="action-icon"><Package size={20} /></div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Ver Estoque</p>
                  <p className="text-xs text-slate-500">Consultar disponibilidade</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="page-content">
          {/* Stock */}
          <div className="card">
            <h2 className="section-title mb-4">Stock de Vacinas</h2>
            <div className="space-y-2">
              {stock.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-md bg-slate-50 border border-slate-100">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-800 text-sm truncate">{item.nome}</h3>
                    <span className={`text-xs font-medium ${
                      item.quantidade > 10 ? 'text-emerald-600' :
                      item.quantidade > 0 ? 'text-amber-600' : 'text-rose-600'
                    }`}>
                      {item.quantidade} doses
                    </span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    item.quantidade > 10 ? 'bg-emerald-500' :
                    item.quantidade > 0 ? 'bg-amber-500' : 'bg-rose-500'
                  }`} />
                </div>
              ))}
              {stock.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">Sem dados de stock.</p>
              )}
            </div>
            {stock.length > 6 && (
              <button onClick={() => onNavigate('stock')} className="w-full mt-3 text-center text-xs text-brand-primary font-semibold hover:text-brand-primary-dark">
                Ver todas as vacinas →
              </button>
            )}
          </div>

          {stats.alertasPendentes > 0 && (
            <div className="card bg-rose-50 border-rose-200">
              <div className="flex items-center gap-2 text-rose-700 font-semibold mb-3 text-sm">
                <AlertCircle size={18} />
                <h2>Alertas de Stock</h2>
              </div>
              <p className="text-sm text-rose-600">
                {stats.alertasPendentes} vacina(s) com stock baixo. Considere fazer novo pedido.
              </p>
              <button onClick={() => onNavigate('alerts')} className="text-xs font-semibold text-rose-700 hover:text-rose-800 mt-2 underline">
                Ver detalhes →
              </button>
            </div>
          )}

          <div className="card flex flex-col items-center py-5 bg-brand-primary/5 border-brand-primary/10">
            <img src="/minsa.png" alt="MINSA" className="h-12 w-auto object-contain" />
            <p className="text-xs text-slate-500 mt-2 font-medium">Ministério da Saúde de Angola</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, variant, delay }: {
  title: string;
  value: number;
  icon: React.ComponentType<{ size?: number }>;
  variant: 'primary' | 'success' | 'warning' | 'danger';
  delay: number;
}) {
  const iconClass = {
    primary: 'stat-icon-primary',
    success: 'stat-icon-success',
    warning: 'stat-icon-warning',
    danger: 'stat-icon-danger',
  }[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="stat-card"
    >
      <div className={`stat-icon ${iconClass}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </motion.div>
  );
}

function UserPlusIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}
