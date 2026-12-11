import React, { useEffect, useState } from 'react';
import { Clock, Bell, Package, Info, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { localStorageService, StockItem, Vaccination, Patient } from '../utils/localStorage';
import { apiFetch, isOffline } from '../utils/api';

interface Alert {
  id: string;
  level: string;
  type: string;
  message: string;
  color: string;
  createdAt: string;
}

function iconForAlert(type: string) {
  const t = type.toLowerCase();
  if (t.includes('stock')) return Package;
  if (t.includes('validade') || t.includes('frasco') || t.includes('prazo')) return Clock;
  if (t.includes('resumo') || t.includes('hoje')) return Bell;
  return Info;
}

function buildOfflineAlerts(): Alert[] {
  const stock = localStorageService.stock.getAll();
  const vaccinations = localStorageService.vaccinations.getAll();
  const patients = localStorageService.patients.getAll();
  const newAlerts: Alert[] = [];
  const now = new Date().toISOString();

  stock.forEach((item: StockItem) => {
    const min = item.minStock ?? 20;
    if (item.quantidade <= min) {
      newAlerts.push({
        id: `stock-${item.id}`,
        level: item.quantidade === 0 ? 'URGENTE' : 'ATENÇÃO',
        type: item.quantidade === 0 ? 'Sem stock' : 'Stock baixo',
        message: `${item.nome} — ${item.quantidade} frascos em stock (mínimo ${min}).`,
        color: item.quantidade === 0 ? 'danger' : 'warning',
        createdAt: now,
      });
    }
  });

  const today = new Date().toISOString().split('T')[0];
  const todayVaccs = vaccinations.filter((v: Vaccination) =>
    v.data_vacinação && v.data_vacinação.startsWith(today)
  );

  newAlerts.push({
    id: 'summary-today',
    level: 'INFO',
    type: 'Resumo do dia',
    message: `${todayVaccs.length} dose(s) administrada(s) hoje · ${patients.length} paciente(s) cadastrado(s).`,
    color: 'primary',
    createdAt: now,
  });

  return newAlerts;
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadAlerts = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await apiFetch('/api/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(Array.isArray(data?.alerts) ? data.alerts : []);
        setLastUpdated(new Date());
      } else if (isOffline()) {
        setAlerts(buildOfflineAlerts());
        setLastUpdated(new Date());
      } else {
        const err = await res.json().catch(() => ({}));
        setLoadError((err as any).error || 'Erro ao carregar alertas do servidor.');
        setAlerts([]);
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
      if (isOffline()) {
        setAlerts(buildOfflineAlerts());
        setLastUpdated(new Date());
      } else {
        setLoadError('Erro de comunicação ao carregar alertas.');
        setAlerts([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const badgeClass = (color: string) => {
    if (color === 'danger') return 'badge-danger';
    if (color === 'warning') return 'badge-warning';
    return 'badge-primary';
  };

  const borderClass = (color: string) => {
    if (color === 'danger') return 'border-l-rose-500';
    if (color === 'warning') return 'border-l-amber-500';
    return 'border-l-brand-primary';
  };

  return (
    <div className="page-content">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="section-title text-lg">Central de Alertas</h2>
          <p className="page-subtitle">Monitorização das actividades e do stock do posto.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={loadAlerts} disabled={loading} className="btn-secondary">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Actualizar
          </button>
          <div className="w-12 h-12 bg-brand-primary/10 text-brand-primary rounded-md flex items-center justify-center">
            <Bell size={24} />
          </div>
        </div>
      </div>

      {loadError && (
        <div className="mb-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{loadError}</span>
        </div>
      )}

      <div className="space-y-4">
        {loading && alerts.length === 0 ? (
          <div className="card py-12 text-center text-slate-400 text-sm">A carregar alertas...</div>
        ) : alerts.length === 0 ? (
          <div className="card py-12 text-center text-slate-400 text-sm">Não há alertas não momento. Todos os stocks estão OK.</div>
        ) : (
          alerts.map((alert) => {
            const Icon = iconForAlert(alert.type);
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`card flex items-start gap-4 border-l-4 ${borderClass(alert.color)} hover:shadow-md transition-shadow`}
              >
                <div className="action-icon w-10 h-10">
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className={`badge ${badgeClass(alert.color)}`}>
                      {alert.level}
                    </span>
                    {lastUpdated && (
                      <span className="text-xs text-slate-400 font-medium">
                        {lastUpdated.toLocaleTimeString('pt-AO')}
                      </span>
                    )}
                  </div>
                  <h3 className="section-title">{alert.type}</h3>
                  <p className="text-slate-600 text-sm mt-1 leading-relaxed">{alert.message}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <div className="card bg-slate-50 border-dashed border-2 border-slate-200 flex flex-col items-center justify-center py-10 text-slate-400 rounded-lg mt-4">
        <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center mb-3 shadow-sm border border-slate-100">
          <Info size={24} strokeWidth={1.5} className="text-slate-300" />
        </div>
        <p className="text-sm font-medium text-slate-500 text-center px-6">
          Os alertas são calculados não servidor sempre que esta página é aberta ou actualizada.
        </p>
      </div>
    </div>
  );
}
