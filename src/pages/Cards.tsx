import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  IdCard,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Syringe,
  User,
} from 'lucide-react';
import apiFetch, { isOffline } from '../utils/api';
import { localStorageService } from '../utils/localStorage';
import VaccinationCard, {
  VaccinationCardHistoryRow,
  VaccinationCardPatient,
  formatCardDate,
} from '../components/VaccinationCard';
import VaccinationCardModal from '../components/VaccinationCardModal';
import CardScaler from '../components/CardScaler';
import { printVaccinationCard } from '../utils/printCard';

const normalize = (value: unknown) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const ageLabel = (birth?: string) => {
  if (!birth) return '';
  const date = new Date(birth);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  let months = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
  if (now.getDate() < date.getDate()) months -= 1;
  if (months < 0) return '';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years <= 0) return `${rest} meses`;
  return `${years} anos${rest ? ` e ${rest} meses` : ''}`;
};

export default function Cards() {
  const [patients, setPatients] = useState<VaccinationCardPatient[]>([]);
  const [selected, setSelected] = useState<VaccinationCardPatient | null>(null);
  const [history, setHistory] = useState<VaccinationCardHistoryRow[]>([]);
  const [search, setSearch] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingCard, setLoadingCard] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadPatients = async () => {
    setLoadingPatients(true);
    setError('');
    try {
      if (isOffline()) {
        const local = localStorageService.patients.getAll() as unknown as VaccinationCardPatient[];
        setPatients(local);
        if (local.length > 0) await selectPatient(local[0]);
        return;
      }
      const res = await apiFetch('/api/pacientes');
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setPatients(list);
        if (list.length > 0) await selectPatient(list[0]);
      } else {
        const payload = await res.json().catch(() => ({}));
        setError((payload as any).error || 'Erro ao carregar a lista de pacientes.');
      }
    } catch (e) {
      console.error('Error loading patients for cards:', e);
      setError('Erro de comunicação ao carregar os pacientes.');
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectPatient = async (patient: VaccinationCardPatient) => {
    setSelected(patient);
    setLoadingCard(true);
    setError('');
    setHistory([]);
    try {
      if (isOffline()) {
        const rows = localStorageService.vaccinations.getByPatientId(patient.id) as unknown as VaccinationCardHistoryRow[];
        setHistory(rows);
        return;
      }
      const res = await apiFetch(`/api/pacientes/${patient.id}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSelected(data);
        setHistory(Array.isArray(data.history) ? data.history : []);
      } else {
        setError((data as any).error || 'Erro ao carregar o cartão deste paciente.');
      }
    } catch (e) {
      console.error('Error loading patient card:', e);
      setError('Erro de comunicação ao carregar o cartão.');
    } finally {
      setLoadingCard(false);
    }
  };

  const filtered = useMemo(() => {
    const term = normalize(search).trim();
    if (!term) return patients;
    return patients.filter((patient) => {
      const haystack = normalize(
        `${patient.nome} ${patient.numero_identificacao || ''} ${patient.provincia || ''} ${patient.localidade || ''}`
      );
      return haystack.includes(term);
    });
  }, [patients, search]);

  return (
    <div className="page-content">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-brand-primary mb-1">
            <IdCard size={18} />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Documento do paciente</span>
          </div>
          <h1 className="page-title">Cartões de Vacinação</h1>
          <p className="page-subtitle">
            Consulte, imprima ou guarde em PDF o cartão oficial de cada paciente. O cartão é actualizado
            automaticamente com as doses registadas não sistema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pacientes</p>
            <p className="text-lg font-black text-slate-900 leading-none mt-1">{patients.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Doses não cartão</p>
            <p className="text-lg font-black text-brand-primary leading-none mt-1">{history.length}</p>
          </div>
          <button
            type="button"
            onClick={loadPatients}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
            title="Actualizar lista"
          >
            <RefreshCw size={15} /> Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[340px_1fr]">
        {/* Lista de pacientes */}
        <div className="card p-0 overflow-hidden">
          <div className="border-b border-slate-100 p-4">
            <div className="relative">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Pesquisar por nome, BI ou província..."
                className="input-field pl-9 text-sm"
                aria-label="Pesquisar paciente"
              />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="max-h-[520px] overflow-y-auto">
            {loadingPatients ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-16 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
                <User size={36} strokeWidth={1.2} />
                <p className="text-sm font-medium">Nenhum paciente encontrado</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filtered.map((patient) => {
                  const active = selected?.id === patient.id;
                  return (
                    <li key={patient.id}>
                      <button
                        type="button"
                        onClick={() => selectPatient(patient)}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                          active ? 'bg-brand-primary/8' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md text-sm font-black ${
                            active ? 'bg-brand-primary text-white' : 'bg-brand-primary/10 text-brand-primary'
                          }`}
                        >
                          {patient.nome?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-slate-900">{patient.nome}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                            <span className="font-mono">{patient.numero_identificacao || 'Sem BI'}</span>
                            <span className="h-1 w-1 rounded-full bg-slate-300" />
                            <span>{ageLabel(patient.data_nascimento)}</span>
                          </span>
                        </span>
                        <Calendar size={16} className={active ? 'text-brand-primary' : 'text-slate-300'} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Pré-visualização do cartão */}
        <div className="card p-0 overflow-hidden">
          {selected ? (
            <>
              <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-primary">
                      <Syringe size={12} /> {history.length} dose(s)
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      N.º {String(selected.id).padStart(4, '0')}
                    </span>
                  </div>
                  <h2 className="mt-1 truncate text-base font-black text-slate-900">{selected.nome}</h2>
                  <p className="text-xs text-slate-500">
                    Nascimento: {formatCardDate(selected.data_nascimento) || '—'}
                    {selected.provincia ? ` · ${selected.provincia}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printVaccinationCard('vaccination-card-page')}
                    className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-brand-primary-dark transition-colors"
                  >
                    <Printer size={15} /> Imprimir / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
                  >
                    <Sparkles size={15} /> Ecrã inteiro
                  </button>
                </div>
              </div>

              <div className="bg-slate-100 p-3">
                {loadingCard ? (
                  <div className="flex h-[420px] items-center justify-center rounded-lg bg-white text-sm font-medium text-slate-400">
                    <RefreshCw size={18} className="mr-2 animate-spin" /> A preparar o cartão...
                  </div>
                ) : (
                  <CardScaler>
                    <VaccinationCard
                      patient={selected}
                      history={history}
                      id="vaccination-card-page"
                    />
                  </CardScaler>
                )}
              </div>
            </>
          ) : (
            <div className="flex min-h-[520px] flex-col items-center justify-center gap-4 p-10 text-center text-slate-400">
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                <IdCard size={40} strokeWidth={1.1} />
              </div>
              <div>
                <p className="text-base font-bold text-slate-700">Seleccione um paciente</p>
                <p className="mt-1 text-sm">O cartão de vacinação será mostrado aqui, pronto a imprimir.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalOpen && selected && (
        <VaccinationCardModal
          patient={selected}
          history={history}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
