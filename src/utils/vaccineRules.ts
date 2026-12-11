export interface Vaccine {
  id: number;
  nome: string;
  doses_por_frasco: number;
  prazo_uso_horas: number;
  grupo_alvo: string;
  total_doses_esquema: number;
  idade_minima_meses?: number;
  idade_maxima_meses?: number;
}

export interface Patient {
  id: number;
  nome: string;
  data_nascimento: string;
  sexo: 'M' | 'F';
  gravida: boolean | number;
  mulher_idade_fertil?: boolean | number;
  data_parto?: string | null;
  localidade?: string;
  contacto_responsavel?: string;
  numero_identificacao?: string;
  criado_em?: string;
}

export interface Administration {
  id: number;
  paciente_id?: number;
  patient_id?: number;
  vacina_id?: number;
  vaccine_id?: number;
  frasco_id?: number;
  numero_dose?: number;
  data_administracao?: string;
  data_vacinação?: string;
  responsavel?: string;
  observacoes?: string;
  vacina_nome?: string;
  vaccine_name?: string;
}

export function calculateAge(birthDate: string): { years: number; months: number; days: number } {
  const birth = new Date(birthDate);
  const now = new Date();
  
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += lastMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function getVaccineStatus(patient: Patient, vaccine: Vaccine, history: Administration[]) {
  const age = calculateAge(patient.data_nascimento);
  const totalMonths = age.years * 12 + age.months;
  const dosesTaken = history.filter(h => h.vacina_id === vaccine.id).length;
  const nome = (vaccine.nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const grupo = (vaccine.grupo_alvo || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const gravida = !!patient.gravida;
  
  if (dosesTaken >= (vaccine.total_doses_esquema || 1)) {
    return { status: 'complete', label: 'Completo' };
  }

  // Regras de negocio estritas
  if (grupo === 'gravida' || nome.includes('gravida')) {
    if (patient.sexo !== 'F') return { status: 'blocked', label: 'Bloqueado: vacina de gravida (apenas sexo feminino)' };
    if (age.years < 10) return { status: 'blocked', label: 'Bloqueado: crianca nao pode receber vacina de gravida' };
    if (!gravida) return { status: 'blocked', label: 'Bloqueado: apenas para gestantes' };
  }

  if (grupo === 'mif') {
    if (patient.sexo !== 'F') return { status: 'blocked', label: 'Bloqueado: vacina MIF (apenas sexo feminino)' };
    if (age.years < 10) return { status: 'blocked', label: 'Bloqueado: crianca nao pode receber vacina MIF' };
    if (age.years < 15) return { status: 'blocked', label: 'Bloqueado: MIF apenas >= 15 anos' };
  }

  // BCG Rules
  if (nome === 'bcg') {
    if (age.years >= 1) return { status: 'blocked', label: 'Bloqueado (>1 ano)' };
  }

  // Rotavirus Rules (limites do cartao de vacinação)
  if (nome.includes('rota') || nome.includes('retra')) {
    if (dosesTaken === 0 && totalMonths > 4) return { status: 'blocked', label: 'Bloqueado: 1.a dose de Rotavirus so ate aos 4 meses' };
    if (dosesTaken > 0 && totalMonths > 7) return { status: 'blocked', label: 'Bloqueado: 2.a dose de Rotavirus so ate aos 7 meses' };
  }

  // Penta and Pneumo
  if (nome.includes('penta') || nome.includes('pneumo')) {
    if (dosesTaken === 0 && age.years >= 2) return { status: 'blocked', label: 'Bloqueado (inicio apos 2 anos)' };
  }

  // Vitamina A
  if (nome.includes('vitamina')) {
    if (totalMonths < 6) return { status: 'blocked', label: 'Bloqueado (<6 meses)' };
  }

  // Default age check based on vaccine configuration
  if (vaccine.idade_minima_meses !== undefined && vaccine.idade_minima_meses !== null && totalMonths < vaccine.idade_minima_meses) {
    return { status: 'blocked', label: `Aguardar (${vaccine.idade_minima_meses}m)` };
  }
  
  if (vaccine.idade_maxima_meses !== undefined && vaccine.idade_maxima_meses !== null && totalMonths > vaccine.idade_maxima_meses) {
    return { status: 'blocked', label: 'Fora da idade' };
  }

  return { status: 'due', label: 'Pendente' };
}
