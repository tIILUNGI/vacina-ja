/**
 * Regras do Bilhete de Identidade (BI) angolano.
 *
 * Formato oficial: 14 caracteres = 9 digitos + 2 letras MAIUSCULAS da
 * provincia + 3 digitos. Exemplo: 006151112LA041.
 * O NIF de pessoa singular e igual ao numero do BI.
 */

export const PROVINCIAS_BI: Record<string, string> = {
  BO: 'Bengo',
  BE: 'Benguela',
  BG: 'Benguela',
  BI: 'Bié',
  CB: 'Cabinda',
  CC: 'Cuando Cubango',
  CD: 'Cuando',
  CG: 'Cubango',
  CN: 'Cuanza Norte',
  CS: 'Cuanza Sul',
  CU: 'Cunene',
  HA: 'Huambo',
  HL: 'Huíla',
  IB: 'Icolo e Bengo',
  LA: 'Luanda',
  LN: 'Lunda Norte',
  LS: 'Lunda Sul',
  MA: 'Malanje',
  MO: 'Moxico',
  ME: 'Moxico Leste',
  NA: 'Namibe',
  UI: 'Uíge',
  ZA: 'Zaire',
};

export const PROVINCIAS: string[] = [
  'Bengo', 'Benguela', 'Bié', 'Cabinda', 'Cuando', 'Cubango',
  'Cuanza Norte', 'Cuanza Sul', 'Cunene', 'Huambo', 'Huíla',
  'Icolo e Bengo', 'Luanda', 'Lunda Norte', 'Lunda Sul', 'Malanje',
  'Moxico', 'Moxico Leste', 'Namibe', 'Uíge', 'Zaire'
];

export const MUNICIPIOS_POR_PROVINCIA: Record<string, string[]> = {
  'Bengo': ['Ambriz', 'Bula Atumba', 'Dande', 'Dembos', 'Nambuangongo', 'Pango Aluquém'],
  'Benguela': ['Balombo', 'Baía Farta', 'Benguela', 'Bocoio', 'Caimbambo', 'Catumbela', 'Chongorói', 'Cubal', 'Ganda', 'Lobito'],
  'Bié': ['Andulo', 'Camacupa', 'Catabola', 'Chinguar', 'Chitembo', 'Cuemba', 'Cunhinga', 'Cuíto', 'Nharea'],
  'Cabinda': ['Belize', 'Buco-Zau', 'Cabinda', 'Cacongo'],
  'Cuando': ['Cuito Cuanavale', 'Dirico', 'Mavinga', 'Rivungo'],
  'Cubango': ['Calai', 'Cuangar', 'Menongue', 'Nancova'],
  'Cuanza Norte': ['Ambaca', 'Banga', 'Bolongongo', 'Cambambe', 'Cazengo', 'Golungo Alto', 'Lucala', 'Ngonguembo', 'Quiculungo', 'Samba Caju'],
  'Cuanza Sul': ['Amboim', 'Cassongue', 'Cela', 'Conda', 'Ebo', 'Libolo', 'Mussende', 'Porto Amboim', 'Quibala', 'Quilenda', 'Seles', 'Sumbe'],
  'Cunene': ['Cahama', 'Cuanhama', 'Curoca', 'Cuvelai', 'Namacunde', 'Ombadja'],
  'Huambo': ['Bailundo', 'Caála', 'Catchiungo', 'Ecunha', 'Huambo', 'Londuimbali', 'Longonjo', 'Mungo', 'Tchicala Tcholohanga', 'Tchindjenje', 'Ucuma'],
  'Huíla': ['Caconda', 'Caluquembe', 'Chipindo', 'Chicomba', 'Cuvango', 'Gambos', 'Humpata', 'Jamba', 'Lubango', 'Matala', 'Quilengues', 'Quipungo'],
  'Icolo e Bengo': ['Bom Jesus', 'Catete', 'Calumbo', 'Cabiri', 'Quiçama', 'Sequele'],
  'Luanda': ['Belas', 'Cacuaco', 'Cazenga', 'Ícolo e Bengo (periferia)', 'Luanda', 'Kilamba Kiaxi', 'Talatona', 'Viana'],
  'Lunda Norte': ['Cambulo', 'Capenda-Camulemba', 'Caungula', 'Chitato', 'Cuango', 'Cuílo', 'Lubalo', 'Lucapa', 'Xá-Muteba'],
  'Lunda Sul': ['Cacolo', 'Dala', 'Muconda', 'Saurimo'],
  'Malanje': ['Cacuso', 'Calandula', 'Cambundi-Catembo', 'Cangandala', 'Caombo', 'Cuaba Nzoji', 'Cunda-Dia-Baze', 'Luquembo', 'Malanje', 'Marimba', 'Massango', 'Mucari', 'Quela', 'Quirima'],
  'Moxico': ['Alto Zambeze', 'Bundas', 'Camanongue', 'Léua', 'Luau', 'Luacano', 'Luchazes', 'Lumeje', 'Moxico (Luena)'],
  'Moxico Leste': ['Cazombo', 'Lumbala Nguimbo', 'Luau (Leste)', 'Nana Candundo'],
  'Namibe': ['Bibala', 'Camucuio', 'Moçâmedes', 'Tômbua', 'Virei'],
  'Uíge': ['Alto Cauale', 'Ambuila', 'Bembe', 'Buengas', 'Damba', 'Maquela do Zombo', 'Milunga', 'Mucaba', 'Negage', 'Puri', 'Quimbele', 'Quitexe', 'Sanza Pombo', 'Songo', 'Uíge', 'Zombo'],
  'Zaire': ['Cuimba', "M'banza Kongo", 'Nóqui', "Nzeto", 'Soyo', 'Tomboco'],
};

export interface BIValidationResult {
  ok: boolean;
  value?: string;
  provincia?: string;
  error?: string;
}

export function validateAngolanBI(raw: unknown): BIValidationResult {
  const value = String(raw ?? '').trim();

  if (!value) {
    return { ok: false, error: 'Número do bilhete de identidade é obrigatório.' };
  }
  if (value.length !== 14) {
    return {
      ok: false,
      error: 'Número do bilhete incorrecto: deve ter exactamente 14 caracteres (ex.: 006151112LA041).',
    };
  }
  if (!/^\d{9}[A-Z]{2}\d{3}$/.test(value)) {
    if (/[a-z]/.test(value)) {
      return {
        ok: false,
        error: 'Número do bilhete incorrecto: as letras da província devem ser MAIÚSCULAS (ex.: 006151112LA041).',
      };
    }
    return {
      ok: false,
      error: 'Número do bilhete incorrecto. Formato oficial: 9 dígitos + 2 letras maiúsculas da província + 3 dígitos (ex.: 006151112LA041).',
    };
  }
  const provincia = PROVINCIAS_BI[value.slice(9, 11)];
  return { ok: true, value, provincia };
}

export function detectProvincia(bi: string): string | null {
  const v = String(bi ?? '').trim();
  if (!/^\d{9}[A-Z]{2}\d{3}$/.test(v)) return null;
  return PROVINCIAS_BI[v.slice(9, 11)] || null;
}

export function getMunicipios(provincia: string): string[] {
  return MUNICIPIOS_POR_PROVINCIA[provincia] || [];
}
