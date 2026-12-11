import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Syringe, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  UserPlus,
  X,
  Info,
  History,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Patient, Vaccine, Administration, getVaccineStatus, calculateAge } from '../utils/vaccineRules';
import { localStorageService, Patient as LocalPatient, Vaccination, StockItem } from '../utils/localStorage';
import apiFetch, { isOffline } from '../utils/api';
import VaccinationCardModal from '../components/VaccinationCardModal';

export default function Vaccinate({ patientId, onComplete }: { patientId?: number | null; onComplete?: () => void }) {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState<Vaccine | null>(null);
  const [user, setUser] = useState<any>(null);
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loadError, setLoadError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [cardPatient, setCardPatient] = useState<any | null>(null);
  const [cardHistory, setCardHistory] = useState<any[]>([]);
  const [showCard, setShowCard] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchVaccines();
    fetchInitialPatients();
    const savedUser = localStorage.getItem('vacina_ja_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    // If patientId is provided, fetch thaté patient
    if (patientId) {
      fetchPatientById(patientId);
    }
    return () => { mounted = false; };
  }, [patientId]);

  const fetchInitialPatients = async () => {
    try {
      if (isOffline()) {
        const all = localStorageService.patients.getAll().slice(-10).reverse();
        setRecentPatients(all as any);
        return;
      }
      const res = await apiFetch('/api/pacientes');
      if (res.ok) {
        const all = await res.json();
        setRecentPatients(Array.isArray(all) ? all.slice(0, 10) : []);
      }
    } catch (e) {
      console.error('Error fetching initial patients:', e);
    }
  };

  const fetchPatientById = async (id: number) => {
    try {
      if (isOffline()) {
        const patient = localStorageService.patients.getById(id);
        if (patient) {
          const history = localStorageService.vaccinations.getByPatientId(id);
          setSelectedPatient({ ...patient, history } as any);
        }
        return;
      }
      const res = await apiFetch(`/api/pacientes/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedPatient(data);
      } else {
        const err = await res.json().catch(() => ({}));
        setLoadError((err as any).error || 'Erro ao carregar o paciente.');
      }
    } catch (error) {
      console.error('Error fetching patient by id:', error);
      setLoadError('Erro de comunicação ao carregar o paciente.');
    }
  };

  const fetchVaccines = async () => {
    try {
      const res = await apiFetch('/api/vacinas');
      if (res.ok) {
        const data = await res.json();
        setVaccines(data);
      } else if (isOffline()) {
        // Fallback local apenas quando nao ha backend configurado
        const list = (() => {
          try { return JSON.parse(localStorage.getItem('vacina_ja_vaccines_list') || '[]'); } catch { return []; }
        })();
        setVaccines(list as any);
      } else {
        const err = await res.json().catch(() => ({}));
        setLoadError((err as any).error || 'Erro ao carregar as vacinas.');
      }
    } catch (error) {
      console.error('Error fetching vaccines:', error);
      setLoadError('Erro de comunicação ao carregar as vacinas.');
    }
  };

  const handleSearch = async (query: string) => {
    setSearch(query);
    if (query.length < 2) {
      setPatients([]);
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      if (isOffline()) {
        const results = localStorageService.patients.search(query);
        setPatients(results as any);
      } else {
        const res = await apiFetch(`/api/pacientes?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          setPatients(await res.json());
        } else {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao pesquisar pacientes.');
          setPatients([]);
        }
      }
    } catch (error) {
      console.error('Error searching patients:', error);
      setLoadError('Erro de comunicação ao pesquisar pacientes.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPatient = async (patient: Patient) => {
    try {
      if (isOffline()) {
        const fullPatient = localStorageService.patients.getById(patient.id);
        if (fullPatient) {
          const history = localStorageService.vaccinations.getByPatientId(patient.id);
          setSelectedPatient({ ...fullPatient, history } as any);
        }
      } else {
        const res = await apiFetch(`/api/pacientes/${patient.id}`);
        if (res.ok) {
          setSelectedPatient(await res.json());
        } else {
          const err = await res.json().catch(() => ({}));
          setLoadError((err as any).error || 'Erro ao carregar os dados do paciente.');
        }
      }
      setPatients([]);
      setSearch('');
    } catch (error) {
      console.error('Error fetching patient details:', error);
      setLoadError('Erro de comunicação ao carregar os dados do paciente.');
    }
  };

  const openPatientCard = async (patient: any) => {
    if (!patient?.id) return;
    try {
      if (isOffline()) {
        const fullPatient = localStorageService.patients.getById(patient.id);
        const rows = localStorageService.vaccinations.getByPatientId(patient.id);
        if (fullPatient) {
          const updated = { ...fullPatient, history: rows };
          setCardPatient(updated);
          setCardHistory(rows);
          setSelectedPatient(updated as any);
        }
      } else {
        const res = await apiFetch(`/api/pacientes/${patient.id}`);
        if (res.ok) {
          const data = await res.json();
          setCardPatient(data);
          setCardHistory(Array.isArray(data.history) ? data.history : []);
          setSelectedPatient(data);
        }
      }
      setShowCard(true);
    } catch (error) {
      console.error('Error opening vaccination card:', error);
    }
  };

  const handleAdminister = async (vaccine: Vaccine) => {
    if (!selectedPatient) return;
    // Validacao de seguranca não frontend (backend tambem valida)
    const status = getVaccineStatus(selectedPatient, vaccine, (selectedPatient as any).history || []);
    if (status.status !== 'due') {
      alert(`Administracao bloqueada: ${status.label}`);
      return;
    }
    try {
      const res = await apiFetch('/api/administrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paciente_id: selectedPatient?.id,
          vacina_id: vaccine.id,
          observacoes: ''
        })
      });
      const data = await res.json().catch(() => ({} as any));
      if (res.ok) {
        const dosesRestantes = data?.dosage_info?.remaining;
        setShowConfirm(null);
        setSuccessMessage(
          `Dose registada com sucesso. Restam ${dosesRestantes ?? '-'} doses não frasco. O cartão foi actualizado.`
        );
        await openPatientCard(selectedPatient);
        if (onComplete) onComplete();
      } else {
        alert((data as any).error || 'Erro ao administrar vacina');
      }
    } catch (error) {
      console.error('Error administering vaccine:', error);
      alert('Erro de comunicacao ao administrar vacina.');
    }
  };

  return (
    <div className="page-content">
      {loadError && (
        <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{loadError}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} /> {successMessage}
          </span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            className="text-emerald-700/70 hover:text-emerald-900"
            aria-label="Fechar aviso"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Pesquisa */}
      <div className="relative z-10">
        <div className="input-group">
          <span className="input-icon"><Search size={20} /></span>
          <input 
            type="text"
            placeholder="Pesquisar paciente por nome ou BI..."
            className="input-field"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {loading && (
            <div className="absolute inset-y-0 right-0 flex items-center pe-3">
              <div className="w-5 h-5 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Resultados da pesquisa — só quando há texto digitado */}
        <AnimatePresence>
          {search.length >= 2 && (
            <motion.div 
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-20 max-h-72 overflow-y-auto"
            >
              {patients.length > 0 ? (
                patients.map((p: any) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPatient(p)}
                    className="w-full px-4 py-3 text-left hover:bg-brand-primary/5 flex items-center justify-between group border-b border-slate-50 last:border-0 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 text-sm group-hover:text-brand-primary transition-colors">{p.nome}</p>
                      <p className="text-xs text-slate-500 mt-0.5">BI: {p.numero_identificacao || 'N/A'} · {calculateAge(p.data_nascimento).years} anos</p>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-brand-primary" />
                  </button>
                ))
              ) : !loading ? (
                <div className="px-4 py-6 text-center text-sm text-slate-500">
                  Nenhum paciente encontrado para &quot;{search}&quot;
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Patient Profile & Calendar */}
      <AnimatePresence mode="wait">
        {selectedPatient ? (
          <motion.div
            key={selectedPatient.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="card bg-brand-primary text-white border-brand-primary-dark !p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 bg-white/20 rounded-lg flex items-center justify-center text-xl font-bold flex-shrink-0">
                  {selectedPatient.nome.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-white text-lg truncate">{selectedPatient.nome}</h2>
                  <p className="text-white/80 flex items-center gap-2 font-medium text-sm mt-0.5">
                    <Clock size={14} /> 
                    {calculateAge(selectedPatient.data_nascimento).years} anos, {calculateAge(selectedPatient.data_nascimento).months} meses
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedPatient(null)}
                className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-md transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vaccines.filter(v => {
                const status = getVaccineStatus(selectedPatient, v, (selectedPatient as any).history || []);
                return status.status !== 'blocked';
              }).map((v) => {
                const status = getVaccineStatus(selectedPatient, v, (selectedPatient as any).history || []);
                return (
                  <button
                    key={v.id}
                    disabled={status.status === 'complete' || status.status === 'blocked'}
                    onClick={() => setShowConfirm(v)}
                    className={`p-4 rounded-lg border text-left transition-all flex items-center justify-between group ${
                      status.status === 'complete' ? 'bg-brand-primary/5 border-brand-primary/20 opacity-90 cursor-default' :
                      status.status === 'due' ? 'bg-white border-slate-200 hover:border-brand-primary hover:shadow-sm' :
                      'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-md flex items-center justify-center ${
                        status.status === 'complete' ? 'bg-white text-brand-primary border border-brand-primary/20' :
                        status.status === 'due' ? 'bg-brand-primary text-white' :
                        'bg-slate-200 text-slate-400'
                      }`}>
                        <Syringe size={24} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-base">{v.nome}</p>
                        <p className={`text-xs font-medium mt-0.5 ${
                          status.status === 'complete' ? 'text-brand-primary' :
                          status.status === 'due' ? 'text-brand-primary/70' :
                          'text-slate-400'
                        }`}>
                          {status.label}
                        </p>
                      </div>
                    </div>
                    {status.status === 'due' && (
                      <div className="w-9 h-9 rounded-md bg-brand-primary/10 text-brand-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                        <Plus size={20} />
                      </div>
                    )}
                    {status.status === 'complete' && <CheckCircle2 size={28} className="text-brand-primary" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <div className="card !p-0 overflow-hidden">
            {recentPatients.length > 0 ? (
              <>
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                  <History size={16} className="text-brand-primary" />
                  <h2 className="section-title text-sm">Pacientes Recentes</h2>
                  <span className="badge badge-primary ml-auto">{recentPatients.length}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {recentPatients.map((p: any) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPatient(p)}
                      className="w-full px-4 py-3 text-left hover:bg-brand-primary/5 flex items-center justify-between group transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-brand-primary transition-colors">{p.nome}</p>
                        <p className="text-xs text-slate-500 mt-0.5">BI: {p.numero_identificacao || 'N/A'} · {calculateAge(p.data_nascimento).years} anos</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-brand-primary" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-16 px-6 flex flex-col items-center justify-center text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-lg flex items-center justify-center mb-4 border border-slate-100">
                  <Syringe size={32} strokeWidth={1.5} className="text-slate-300" />
                </div>
                <h2 className="font-semibold text-slate-700 text-base mb-1">Pronto para Vacinar</h2>
                <p className="text-center max-w-sm text-sm text-slate-500">
                  Pesquise um paciente acima para ver o calendário vacinal e registar novas doses.
                </p>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden border border-slate-200"
            >
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-brand-primary/10 text-brand-primary rounded-lg flex items-center justify-center mx-auto">
                  <ShieldCheck size={40} />
                </div>
                
                <div className="space-y-2">
                  <h3 className="section-title text-lg">Confirmar Vacinação</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Está prestes a registar a vacina <span className="font-semibold text-brand-primary">{showConfirm.nome}</span> para <span className="font-semibold text-slate-900">{selectedPatient?.nome}</span>.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg text-left space-y-3 border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="form-label mb-0">Responsável</span>
                    <span className="font-semibold text-slate-900 text-sm">{user?.nome_completo}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="form-label mb-0">Data</span>
                    <span className="font-semibold text-slate-900 text-sm">{new Date().toLocaleDateString('pt-AO')}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => handleAdminister(showConfirm)}
                    className="btn-primary w-full"
                  >
                    Confirmar e Registar
                  </button>
                  <button 
                    onClick={() => setShowConfirm(null)}
                    className="btn-secondary w-full"
                  >
                    Cancelar Operação
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {showCard && cardPatient && (
        <VaccinationCardModal
          patient={cardPatient}
          history={cardHistory}
          onClose={() => setShowCard(false)}
        />
      )}

    </div>
  );
}

function Plus({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
