import React, { useState, useEffect } from 'react';
import {
  Search,
  UserPlus,
  ChevronRight,
  Calendar,
  Phone,
  MapPin,
  IdCard,
  History,
  Syringe,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Users,
  Trash2,
  Edit2,
  Eye,
  Settings,
  MoreVertical,
  Download,
  Printer,
  Loader2,
  BadgeCheck
} from 'lucide-react';
import apiFetch, { isOffline } from '../utils/api';
import { motion, AnimatePresence } from 'motion/react';
import { Patient, Administration, calculateAge, getVaccineStatus, Vaccine } from '../utils/vaccineRules';
import { localStorageService, Patient as LocalPatient, Vaccination } from '../utils/localStorage';
import { validateAngolanBI, detectProvincia, PROVINCIAS, getMunicipios } from '../utils/angola';
import VaccinationCardModal from '../components/VaccinationCardModal';

export default function Patients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [vaccinationHistory, setVaccinationHistory] = useState<Vaccination[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [user, setUser] = useState<any>(null);

  const [viewingPatient, setViewingPatient] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');
  const [showCard, setShowCard] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    data_nascimento: '',
    sexo: 'M' as 'M' | 'F',
    numero_identificacao: '',
    localidade: '',
    provincia: '',
    municipio: '',
    contacto_responsavel: '',
    gravida: false,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState('');
  const [biLookup, setBiLookup] = useState<{
    loading: boolean;
    status: 'idle' | 'success' | 'info' | 'error';
    message: string;
  }>({ loading: false, status: 'idle', message: '' });

  useEffect(() => {
    let mounted = true;
    fetchPatients();
    const savedUser = localStorage.getItem('vacina_ja_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    if (showAddForm) {
      setFormData({
        nome: editingPatient?.nome || '',
        data_nascimento: editingPatient?.data_nascimento || '',
        sexo: editingPatient?.sexo || 'M',
        numero_identificacao: editingPatient?.numero_identificacao || '',
        localidade: editingPatient?.localidade || '',
        provincia: editingPatient?.provincia || '',
    municipio: (editingPatient as any)?.municipio || (editingPatient as any)?.localidade || '',
        contacto_responsavel: editingPatient?.contacto_responsavel || '',
        gravida: !!editingPatient?.gravida,
      });
      setFormErrors({});
      setBiLookup({ loading: false, status: 'idle', message: '' });
    }
    return () => { mounted = false; };
  }, [showAddForm, editingPatient]);

  const fetchPatients = async (query = '') => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/pacientes${query ? `?q=${encodeURIComponent(query)}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        setLoadError('');
        setPatients(data);
      } else if (isOffline()) {
        let allPatients = localStorageService.patients.getAll();
        if (query) {
          const lowerQuery = query.toLowerCase();
          allPatients = allPatients.filter((p: LocalPatient) => 
            p.nome.toLowerCase().includes(lowerQuery) ||
            (p.numero_identificacao && p.numero_identificacao.toLowerCase().includes(lowerQuery))
          );
        }
        setPatients(allPatients);
      } else {
        const err = await res.json().catch(() => ({}));
        setLoadError((err as any).error || 'Erro ao carregar pacientes do servidor.');
        setPatients([]);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
      if (isOffline()) {
        setPatients(localStorageService.patients.getAll());
      } else {
        setLoadError('Erro de comunicacao ao carregar pacientes.');
        setPatients([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPatients(search);
  };

  const handleSelectPatient = async (id: number) => {
    const patient = patients.find(p => p.id === id);
    if (patient) {
      setSelectedPatient(patient);
      try {
        const res = await apiFetch(`/api/pacientes/${id}`);
        if (res.ok) {
          const data = await res.json();
          setVaccinationHistory(data.history || []);
        } else if (isOffline()) {
          const history = localStorageService.vaccinations.getByPatientId(id);
          setVaccinationHistory(history);
        } else {
          setVaccinationHistory([]);
        }
      } catch (e) {
        if (isOffline()) {
          const history = localStorageService.vaccinations.getByPatientId(id);
          setVaccinationHistory(history);
        } else {
          setVaccinationHistory([]);
        }
      }
    }
  };

  const handleDeletePatient = async (id: number) => {
    if (!confirm('Tem certeza que deseja eliminar este paciente? Esta ação não pode ser desfeita.')) return;
    try {
      const res = await apiFetch(`/api/pacientes/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert((data as any).error || 'Erro ao eliminar paciente.');
        return;
      }
      if (isOffline()) localStorageService.patients.delete(id);
      if (selectedPatient?.id === id) setSelectedPatient(null);
      if (viewingPatient?.id === id) setViewingPatient(null);
      fetchPatients();
    } catch (error) {
      console.error('Error deleting patient:', error);
      alert('Erro de comunicacao ao eliminar paciente.');
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    const nome = formData.nome.trim();
    const age = formData.data_nascimento ? calculateAge(formData.data_nascimento) : null;

    if (!nome || nome.length < 3) {
      errors.nome = 'Nome e obrigatorio (minimo 3 caracteres).';
    } else if (!/^[\p{L}\p{M}'’\-\s.]{3,120}$/u.test(nome)) {
      errors.nome = 'Nome invalido. Use apenas letras e espacos.';
    }

    if (!formData.data_nascimento) {
      errors.data_nascimento = 'Data de nascimento e obrigatoria.';
    } else {
      const birthDate = new Date(formData.data_nascimento);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(birthDate.getTime())) {
        errors.data_nascimento = 'Data de nascimento invalida.';
      } else if (birthDate > today) {
        errors.data_nascimento = 'Data de nascimento nao pode ser futura.';
      } else if (age && age.years > 120) {
        errors.data_nascimento = 'Idade nao pode ser superior a 120 anos.';
      }
    }

    if (!formData.sexo || !['M', 'F'].includes(formData.sexo)) {
      errors.sexo = 'Sexo e obrigatorio.';
    }

    const biTrim = formData.numero_identificacao.trim();
    const ageYears = age?.years ?? null;
    if (!biTrim) {
      if (ageYears === null || ageYears >= 8) {
        errors.numero_identificacao = 'N? do bilhete ? obrigat?rio para pessoas com 8 anos ou mais.';
      }
    } else {
      const biCheck = validateAngolanBI(biTrim);
      if (!biCheck.ok) {
        errors.numero_identificacao = biCheck.error || 'N?mero do bilhete incorrecto.';
      }
    }

    if (formData.localidade && formData.localidade.trim().length < 2) {
      errors.localidade = 'Localidade deve ter pelo menos 2 caracteres.';
    }

    if (formData.contacto_responsavel && !/^[0-9+\s-]{7,20}$/.test(formData.contacto_responsavel.trim())) {
      errors.contacto_responsavel = 'Contacto telefonico invalido.';
    }

    // Regras de negocio obrigatorias
    if (formData.gravida) {
      if (formData.sexo !== 'F') {
        errors.gravida = 'Regra de negocio: paciente masculinão nao pode constar como gravida.';
      } else if (age && age.years < 10) {
        errors.gravida = 'Regra de negocio: crianca nao pode constar como gravida.';
      } else if (age && age.years > 60) {
        errors.gravida = 'Idade incompativel com estado de gravidez.';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLookupBI = async () => {
    const bi = formData.numero_identificacao.trim();
    const check = validateAngolanBI(bi);
    if (!check.ok) {
      setFormErrors(prev => ({ ...prev, numero_identificacao: check.error || 'Numero do bilhete incorrecto.' }));
      setBiLookup({ loading: false, status: 'error', message: check.error || 'Numero do bilhete incorrecto.' });
      return;
    }

    setBiLookup({ loading: true, status: 'idle', message: 'A consultar dados do BI...' });
    try {
      const res = await apiFetch(`/api/lookup/bi/${encodeURIComponent(bi)}`);
      const data: any = await res.json().catch(() => ({}));

      if (!res.ok) {
        setBiLookup({ loading: false, status: 'error', message: data.error || 'Falha ao consultar o BI.' });
        return;
      }

      if (!data.found) {
        setFormData(prev => ({
          ...prev,
          provincia: prev.provincia || data.provincia_detectada || detectProvincia(bi) || '',
        }));
        setBiLookup({
          loading: false,
          status: 'info',
          message: data.message || 'Dados nao encontrados automaticamente. Preencha os restantes campos manualémente.',
        });
        return;
      }

      const p = data.patient || {};
      setFormData(prev => ({
        ...prev,
        nome: p.nome || prev.nome,
        data_nascimento: p.data_nascimento || prev.data_nascimento,
        sexo: (p.sexo === 'M' || p.sexo === 'F') ? p.sexo : prev.sexo,
        localidade: p.localidade || prev.localidade,
        provincia: p.provincia || prev.provincia || data.provincia_detectada || detectProvincia(bi) || '',
          municipio: (p as any).municipio || (p as any).localidade || prev.municipio || '',
        contacto_responsavel: p.contacto_responsavel || prev.contacto_responsavel,
      }));
      setFormErrors(prev => {
        const next = { ...prev };
        delete next.numero_identificacao;
        return next;
      });
      setBiLookup({
        loading: false,
        status: 'success',
        message: data.message || (data.source === 'local'
          ? 'Dados carregados do cadastro local.'
          : 'Dados preenchidos automaticamente a partir da consulta NIF/AGT.'),
      });
    } catch (error) {
      console.error('BI lookup error:', error);
      setBiLookup({ loading: false, status: 'error', message: 'Erro de comunicacao ao consultar o BI.' });
    }
  };

  const handleSavePatient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;

    const patientData: any = {
      nome: formData.nome.trim(),
      data_nascimento: formData.data_nascimento,
      sexo: formData.sexo,
      numero_identificacao: formData.numero_identificacao.trim(),
      localidade: formData.localidade.trim(),
      provincia: formData.provincia.trim(),
      municipio: (formData.municipio || '').trim(),
      contacto_responsavel: formData.contacto_responsavel.trim(),
      gravida: formData.gravida ? 1 : 0,
      data_parto: null
    };

    try {
      const endpoint = editingPatient ? `/api/pacientes/${editingPatient.id}` : '/api/pacientes';
      const method = editingPatient ? 'PUT' : 'POST';
      const res = await apiFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientData)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert((data as any).error || 'Erro ao salvar paciente.');
        return;
      }
      // Espelha não cache local apenas em modo offline (sem backend configurado).
      if (isOffline()) {
        if (editingPatient) localStorageService.patients.update(editingPatient.id, { ...patientData, gravida: !!formData.gravida } as any);
        else localStorageService.patients.add({ ...patientData, gravida: !!formData.gravida } as any);
      }
      alert(editingPatient ? 'Paciente atualizado com sucesso!' : 'Paciente cadastrado com sucesso!');
      setShowAddForm(false);
      setEditingPatient(null);
      fetchPatients();
    } catch (error) {
      console.error('Error saving patient:', error);
      alert('Erro de comunicacao ao salvar paciente.');
    }
  };

  return (
    <div className="page-content">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <form onSubmit={handleSearch} className="input-group w-full md:w-[400px]">
          <span className="input-icon"><Search size={20} /></span>
          <input 
            type="text"
            placeholder="Pesquisar por nome ou BI..."
            className="input-field"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        <button 
          onClick={() => {
            setEditingPatient(null);
            setShowAddForm(true);
          }}
          className="btn-primary"
        >
          <UserPlus size={24} /> Novo Cadastro
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Patients List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-0 overflow-hidden">
            <div className="card-header px-5 md:px-6 pt-5 md:pt-6 mb-0">
              <h2 className="section-title">Registo de Pacientes</h2>
              <span className="badge badge-primary">{patients.length} total</span>
            </div>
            {loadError && (
              <div className="mx-5 mt-3 px-3 py-2 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{loadError}</span>
              </div>
            )}
            <div className="divide-y divide-slate-50 max-h-[800px] overflow-y-auto">
              {loading ? (
                <div className="p-20 text-center"><div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div><p className="text-slate-400 font-semibold text-sm">A carregar dados...</p></div>
              ) : patients.length > 0 ? (
                patients.map((p) => (
                  <div
                    key={p.id}
                    className={`group w-full p-6 text-left hover:bg-brand-primary/5 transition-all flex items-center justify-between border-l-4 ${
                      selectedPatient?.id === p.id ? 'bg-brand-primary/10 border-brand-primary' : 'border-transparent'
                    }`}
                  >
                    <button onClick={() => handleSelectPatient(p.id)} className="flex-1 text-left">
                      <p className="font-semibold text-slate-900 text-base tracking-tight group-hover:text-brand-primary transition-colors">{p.nome}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slate-400 font-medium">BI: {p.numero_identificacao || 'N/A'}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                        <span className="text-xs text-slate-400 font-medium">{calculateAge(p.data_nascimento).years} Anos</span>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                       <button onClick={() => setViewingPatient(p)} className="p-2.5 bg-white text-slate-400 hover:text-brand-primary rounded-md shadow-sm border border-slate-100 transition-all"><Eye size={18} /></button>
                       <button onClick={() => { setEditingPatient(p); setShowAddForm(true); }} className="p-2.5 bg-white text-slate-400 hover:text-brand-primary rounded-md shadow-sm border border-slate-100 transition-all"><Edit2 size={18} /></button>
                       <button onClick={() => handleDeletePatient(p.id)} className="p-2.5 bg-white text-slate-400 hover:text-rose-600 rounded-md shadow-sm border border-slate-100 transition-all"><Trash2 size={18} /></button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-20 text-center text-slate-400 font-medium text-sm">Nenhum paciente encontrado.</div>
              )}
            </div>
          </div>
        </div>

        {/* Patient Details */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedPatient ? (
              <motion.div
                key={selectedPatient.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="card">
                  <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col sm:flex-row gap-6 items-center">
                    <div className="w-20 h-20 bg-brand-primary/10 text-brand-primary rounded-lg flex items-center justify-center text-3xl font-bold">
                      {selectedPatient.nome.charAt(0)}
                    </div>
                    <div className="text-center sm:text-left">
                      <h2 className="section-title text-xl">{selectedPatient.nome}</h2>
                      <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-2">
                        <p className="text-slate-500 flex items-center gap-2 font-medium text-sm">
                          <Calendar size={16} className="text-brand-primary" /> 
                          {new Date(selectedPatient.data_nascimento).toLocaleDateString('pt-AO')} 
                        </p>
                        <span className="w-1.5 h-1.5 bg-slate-200 rounded-full mt-1.5 hidden sm:block"></span>
                        <p className="text-brand-primary font-medium text-sm">
                          {calculateAge(selectedPatient.data_nascimento).years} anos e {calculateAge(selectedPatient.data_nascimento).months} meses
                        </p>
                      </div>
                    </div>
                  </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => setShowCard(true)}
                          className="h-10 px-3 bg-brand-primary text-white rounded-md hover:bg-brand-primary-dark transition-all flex items-center gap-2"
                          title="Abrir cartão de vacinação"
                        >
                          <IdCard size={18} />
                          <span className="hidden sm:inline text-xs font-bold">Cartão de Vacinação</span>
                        </button>
                        <button 
                          onClick={() => {
                            setEditingPatient(selectedPatient);
                            setShowAddForm(true);
                          }}
                          className="w-10 h-10 bg-slate-100 text-slate-600 rounded-md hover:bg-brand-primary hover:text-white transition-all flex items-center justify-center"
                          title="Editar paciente"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeletePatient(selectedPatient.id)}
                          className="w-10 h-10 bg-slate-100 text-rose-500 rounded-md hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center"
                          title="Eliminar paciente"
                        >
                          <Trash2 size={18} />
                        </button>
                      {selectedPatient.gravida && selectedPatient.sexo === 'F' && calculateAge(selectedPatient.data_nascimento).years >= 14 && (
                        <span className="badge badge-warning flex items-center self-center">Grávida</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-slate-50">
                    <InfoItem icon={IdCard} label="Identificação" value={selectedPatient.numero_identificacao || 'N/A'} />
                    <InfoItem icon={Phone} label="Contacto" value={selectedPatient.contacto_responsavel || selectedPatient.telefone || 'N/A'} />
                    <InfoItem icon={MapPin} label="Localidade / Província" value={
                      selectedPatient.localidade
                        ? `${selectedPatient.localidade}${selectedPatient.provincia ? ` · ${selectedPatient.provincia}` : ''}`
                        : (selectedPatient.provincia || selectedPatient.endereco || 'N/A')
                    } />
                    <InfoItem icon={Calendar} label="Sexo" value={selectedPatient.sexo === 'M' ? 'Masculino' : 'Feminino'} />
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div>
                      <h3 className="section-title">Histórico de Vacinação</h3>
                      <p className="page-subtitle mt-1">Cartão Digital de {selectedPatient.nome.split(' ')[0]}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                       <button
                         onClick={() => setShowCard(true)}
                         className="p-2 bg-slate-50 text-slate-400 hover:text-brand-primary rounded-md transition-all"
                         title="Abrir cartão / Guardar PDF"
                       >
                         <Download size={20} />
                       </button>
                       <button
                         onClick={() => setShowCard(true)}
                         className="p-2 bg-slate-50 text-slate-400 hover:text-brand-primary rounded-md transition-all"
                         title="Imprimir cartão"
                       >
                         <Printer size={20} />
                       </button>
                       <span className="badge badge-primary">
                        {vaccinationHistory.length} dose(s)
                      </span>
                    </div>
                  </div>
                  
                  {vaccinationHistory.length === 0 ? (
                    <div className="flex items-center justify-center py-16 text-slate-400 flex-col gap-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-md flex items-center justify-center shadow-sm">
                        <Syringe size={32} />
                      </div>
                      <p className="font-medium text-sm">Sem registos de vacinação</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {vaccinationHistory.map((vacc) => (
                        <div key={vacc.id} className="group flex items-center justify-between p-4 bg-white border border-slate-100 rounded-lg hover:border-brand-primary/30 hover:shadow-sm transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-brand-primary/10 text-brand-primary rounded-md flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all">
                              <CheckCircle2 size={24} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 text-base">{vacc.vaccine_name}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-medium text-brand-primary">Dose {vacc.dose_number}</span>
                                <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                <span className="text-xs font-medium text-slate-400">{vacc.local_aplicacao}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-semibold text-slate-900">
                              {vacc.data_vacinação ? new Date(vacc.data_vacinação).toLocaleDateString('pt-AO') : ''}
                            </p>
                            <p className="text-xs font-medium text-slate-400 mt-1">Confirmada</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="card h-full flex flex-col items-center justify-center py-32 text-slate-400">
                <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                  <Users size={64} strokeWidth={1} />
                </div>
                <p className="section-title text-lg">Seleccione um paciente para ver os detalhes</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add/Edit Patient Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="bg-white rounded-lg shadow-lg w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200"
            >
              <div className="card-header px-6 md:px-8 pt-6 md:pt-8 mb-0 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="action-icon w-14 h-14"><UserPlus size={28} /></div>
                  <div>
                    <h2 className="section-title text-lg">
                      {editingPatient ? 'Editar Cadastro' : 'Novo Cadastro'}
                    </h2>
                    <p className="page-subtitle">Preencha as informações do paciente</p>
                  </div>
                </div>
                <button onClick={() => setShowAddForm(false)} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-md text-slate-400 hover:text-slate-900 transition-all">
                  <X size={24} />
                </button>
              </div>
              <form className="p-4 md:p-5 space-y-4 overflow-y-auto" onSubmit={handleSavePatient}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="form-label">Nome Completo *</label>
                    <input value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required className="input-field" placeholder="Ex: Maria José" />
                    {formErrors.nome && <p className="text-xs text-rose-600 font-medium">{formErrors.nome}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Data de Nascimento *</label>
                    <input value={formData.data_nascimento} onChange={e => setFormData({...formData, data_nascimento: e.target.value})} type="date" required className="input-field" />
                    {formErrors.data_nascimento && <p className="text-xs text-rose-600 font-medium">{formErrors.data_nascimento}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Sexo *</label>
                    <select value={formData.sexo} onChange={e => setFormData({...formData, sexo: e.target.value as 'M' | 'F'})} required className="input-field">
                      <option value="M">Masculino</option>
                      <option value="F">Feminino</option>
                    </select>
                    {formErrors.sexo && <p className="text-xs text-rose-600 font-medium">{formErrors.sexo}</p>}
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="form-label">Nº Identificação (BI Angolano) <span className='text-slate-400 font-normal'>(opcional &lt; 8 anos)</span></label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        value={formData.numero_identificacao}
                        onChange={e => {
                          const value = e.target.value;
                          setFormData({...formData, numero_identificacao: value});
                          if (biLookup.status !== 'idle') setBiLookup({ loading: false, status: 'idle', message: '' });
                          if (formErrors.numero_identificacao) {
                            setFormErrors(prev => { const next = { ...prev }; delete next.numero_identificacao; return next; });
                          }
                        }}
                        className="input-field font-monão tracking-wider"
                        placeholder="006151112LA041"
                        maxLength={14}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        aria-describedby="bi-help"
                        onBlur={() => {
                          const check = validateAngolanBI(formData.numero_identificacao);
                          if (check.ok && biLookup.status === 'idle' && !biLookup.loading) {
                            handleLookupBI();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleLookupBI}
                        disabled={biLookup.loading || !formData.numero_identificacao.trim()}
                        className="btn-secondary whitespace-nowrap flex items-center justify-center gap-2"
                        title="Consultar o BI/NIF e preencher os dados automaticamente"
                      >
                        {biLookup.loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                        {biLookup.loading ? 'A consultar...' : 'Consultar BI'}
                      </button>
                    </div>
                    <p id="bi-help" className="text-[11px] text-slate-400 leading-relaxed">
                      Formato oficial: 9 dígitos + 2 letras maiúsculas da província + 3 dígitos. Letras minúsculas, espaços, hífens ou caracteres estranhos são rejeitados.
                    </p>
                    {formErrors.numero_identificacao && (
                      <p className="text-xs text-rose-600 font-medium flex items-start gap-1.5">
                        <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {formErrors.numero_identificacao}
                      </p>
                    )}
                    {biLookup.message && (
                      <div className={`text-xs font-medium flex items-start gap-1.5 rounded-md px-3 py-2 border ${
                        biLookup.status === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : biLookup.status === 'error'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                      }`}>
                        {biLookup.status === 'success' ? <BadgeCheck size={15} className="mt-0.5 flex-shrink-0" /> : <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />}
                        <span>
                                  {biLookup.message.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
                                    /^https?:\/\//.test(part)
                                      ? <a key={i} href={part} target="_blank" rel="noreferrer" className="underline font-medium break-all">Portal do Contribuinte (AGT)</a>
                                      : <span key={i}>{part}</span>
                                  )}
                                </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Localidade / Residência</label>
                    <input value={formData.localidade} onChange={e => setFormData({...formData, localidade: e.target.value})} className="input-field" placeholder="Ex: Maianga, Rua X" />
                    {formErrors.localidade && <p className="text-xs text-rose-600 font-medium">{formErrors.localidade}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Província</label>
                    <select
                      value={formData.provincia}
                      onChange={e => setFormData({...formData, provincia: e.target.value, municipio: ''})}
                      className="input-field"
                    >
                      <option value="">Selecionar província...</option>
                      {PROVINCIAS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Município</label>
                    <select
                      value={formData.municipio}
                      onChange={e => setFormData({...formData, municipio: e.target.value})}
                      className="input-field"
                      disabled={!formData.provincia}
                    >
                      <option value="">{formData.provincia ? 'Selecionar município...' : 'Selecione primeiro a província'}</option>
                      {getMunicipios(formData.provincia).map(m => <option key={m} value={m}>{m}</option>)}
                      {formData.municipio && !getMunicipios(formData.provincia).includes(formData.municipio) && (
                        <option value={formData.municipio}>{formData.municipio}</option>
                      )}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="form-label">Contacto Telefónico</label>
                    <input
                      type="tel"
                      inputMode="tel"
                      maxLength={20}
                      value={formData.contacto_responsavel}
                      onChange={e => {
                        const v = e.target.value.replace(/[^0-9+\s-]/g, '');
                        setFormData({...formData, contacto_responsavel: v});
                      }}
                      className="input-field"
                      placeholder="9XX XXX XXX"
                    />
                    {formErrors.contacto_responsavel && <p className="text-xs text-rose-600 font-medium">{formErrors.contacto_responsavel}</p>}
                  </div>
                </div>

                {formData.sexo === 'F' && formData.data_nascimento && (() => {
                  const age = calculateAge(formData.data_nascimento);
                  return age.years >= 15 && (
                    <div className="flex gap-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" checked={formData.gravida} onChange={e => setFormData({...formData, gravida: e.target.checked})} className="w-5 h-5 rounded text-brand-primary border-slate-300 focus:ring-brand-primary/20" />
                        <span className="text-sm font-medium text-slate-600 group-hover:text-brand-primary transition-colors">Grávida?</span>
                      </label>
                    </div>
                  );
                })()}

                <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancelar</button>
                  <button type="submit" className="btn-primary">
                    {editingPatient ? 'Actualizar Paciente' : 'Finalizar Cadastro'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {viewingPatient && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="bg-white rounded-lg shadow-lg w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200"
            >
              <div className="p-8 relative bg-brand-primary text-white flex flex-col items-center shrink-0">
                <button onClick={() => setViewingPatient(null)} className="absolute right-6 top-6 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-md transition-all"><X size={24} /></button>
                <div className="w-20 h-20 bg-white/20 rounded-lg flex items-center justify-center text-3xl font-bold mb-4 border border-white/30">{viewingPatient.nome.charAt(0)}</div>
                <h2 className="section-title text-white text-xl text-center">{viewingPatient.nome}</h2>
                <div className="flex items-center gap-4 mt-2 opacity-80 font-medium text-sm">
                  <span>{calculateAge(viewingPatient.data_nascimento).years} Anos</span>
                  <span className="w-1 h-1 bg-white rounded-full"></span>
                  <span>{viewingPatient.sexo === 'M' ? 'Masculino' : 'Feminino'}</span>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-6 overflow-y-auto">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="form-label mb-1 flex items-center gap-2"><IdCard size={14} className="text-brand-primary" /> Identificação</p>
                      <p className="text-base font-semibold text-slate-900">{viewingPatient.numero_identificacao || 'SEM BI'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="form-label mb-1 flex items-center gap-2"><Phone size={14} className="text-brand-primary" /> Contacto</p>
                      <p className="text-base font-semibold text-slate-900">{viewingPatient.contacto_responsavel || 'N/A'}</p>
                    </div>
                    <div className="col-span-2 p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <p className="form-label mb-1 flex items-center gap-2"><MapPin size={14} className="text-brand-primary" /> Morada / Localidade</p>
                      <p className="text-base font-semibold text-slate-900">
                        {viewingPatient.localidade || viewingPatient.endereco || 'Não informada'}
                        {viewingPatient.provincia ? ` · ${viewingPatient.provincia}` : ''}
                      </p>
                    </div>
                 </div>

                 <div className="flex justify-center gap-4 mt-6">
                   <button onClick={() => { setViewingPatient(null); setEditingPatient(viewingPatient); setShowAddForm(true); }} className="btn-primary flex-1"><Edit2 size={20} /> Editar Perfil</button>
                   <button onClick={() => handleDeletePatient(viewingPatient.id)} className="btn-danger flex-1"><Trash2 size={20} /> Eliminar</button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {showCard && selectedPatient && (
        <VaccinationCardModal
          patient={selectedPatient}
          history={vaccinationHistory as any}
          onClose={() => setShowCard(false)}
        />
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: any) {
  return (
    <div className="space-y-1">
      <p className="form-label flex items-center gap-2 mb-0">
        <Icon size={14} className="text-brand-primary" /> {label}
      </p>
      <p className="text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}
