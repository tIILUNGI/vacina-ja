import React from 'react';
import StarMascot, { StarColor, STAR_PALETTE } from './StarMascot';

export interface VaccinationCardPatient {
  id: number;
  nome: string;
  data_nascimento: string;
  sexo?: 'M' | 'F' | string;
  numero_identificacao?: string;
  provincia?: string;
  localidade?: string;
  contacto_responsavel?: string;
  telefone?: string;
  endereco?: string;
  gravida?: boolean | number;
}

export interface VaccinationCardHistoryRow {
  id?: number;
  vacina_nome?: string;
  vaccine_name?: string;
  numero_dose?: number;
  dose_number?: number;
  data_administracao?: string;
  data_vacinação?: string;
  lote?: string;
  responsavel_nome?: string;
  local_aplicacao?: string;
  observacoes?: string;
}

interface VaccinationCardProps {
  patient: VaccinationCardPatient;
  history: VaccinationCardHistoryRow[];
  id?: string;
}

type VaccineKind =
  | 'bcg'
  | 'hepb'
  | 'polio'
  | 'vpi'
  | 'penta'
  | 'pneumo'
  | 'rota'
  | 'malaria'
  | 'vita'
  | 'sarampo'
  | 'febre'
  | 'albendazol'
  | 'td'
  | 'td_gestante'
  | 'other';

const normalize = (value: unknown) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const kindOf = (name: unknown): VaccineKind => {
  const n = normalize(name);
  if (!n) return 'other';
  if (n.includes('bcg')) return 'bcg';
  if (n.includes('hepatite')) return 'hepb';
  if (n.includes('vpi') || (n.includes('polio') && (n.includes('injet') || n.includes('ipv')))) return 'vpi';
  if (n.includes('polio') || n.includes('vpo') || n.includes('sabin')) return 'polio';
  if (n.includes('penta')) return 'penta';
  if (n.includes('pneumo')) return 'pneumo';
  if (n.includes('rota')) return 'rota';
  if (n.includes('malaria')) return 'malaria';
  if (n.includes('vitamina')) return 'vita';
  if (n.includes('sarampo') || n.includes('rubel') || n.includes('rub')) return 'sarampo';
  if (n.includes('febre') || n.includes('amarela')) return 'febre';
  if (n.includes('albendazol')) return 'albendazol';
  if (n.includes('gestante')) return 'td_gestante';
  if (n.includes('tetan') || n.includes('difteria') || n === 'td' || n.includes(' td') || n.endsWith('td')) return 'td';
  return 'other';
};

const rowName = (row: VaccinationCardHistoryRow) => row.vacina_nome || row.vaccine_name || '';
const rowDose = (row: VaccinationCardHistoryRow) => {
  const n = Number(row.numero_dose ?? row.dose_number ?? 1);
  return Number.isFinite(n) && n > 0 ? n : 1;
};
const rowDate = (row?: VaccinationCardHistoryRow) => row?.data_administracao || row?.data_vacinação || '';
const rowLote = (row?: VaccinationCardHistoryRow) => row?.lote || '';

const parseDate = (value?: string): Date | null => {
  if (!value) return null;
  const s = String(value);
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const formatCardDate = (value?: string): string => {
  const d = parseDate(value);
  if (!d) return '';
  return d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const todayLabel = () =>
  new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });

const ageMonthsAt = (birth?: string, at?: string): number | null => {
  const b = parseDate(birth);
  const d = parseDate(at);
  if (!b || !d) return null;
  let months = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth());
  if (d.getDate() < b.getDate()) months -= 1;
  return months >= 0 ? months : null;
};

const BOOSTER_ROWS = [
  { label: '12 meses', months: 12 },
  { label: '18 meses', months: 18 },
  { label: '2 anos', months: 24 },
  { label: '2 anos e 6 meses', months: 30 },
  { label: '3 anos', months: 36 },
  { label: '3 anos e 6 meses', months: 42 },
  { label: '4 anos', months: 48 },
  { label: '4 anos e 6 meses', months: 54 },
  { label: '5 anos', months: 60 },
];

function useCardData(patient: VaccinationCardPatient, history: VaccinationCardHistoryRow[]) {
  return React.useMemo(() => {
    const rows = Array.isArray(history) ? history : [];

    const findDose = (kind: VaccineKind, dose: number): VaccinationCardHistoryRow | undefined => {
      return rows.find((row) => kindOf(rowName(row)) === kind && rowDose(row) === dose);
    };

    const findLatest = (kind: VaccineKind): VaccinationCardHistoryRow | undefined => {
      return rows.find((row) => kindOf(rowName(row)) === kind);
    };

    const rowFor = (kind: VaccineKind, dose = 1) => {
      const row = findDose(kind, dose);
      return row ? { date: rowDate(row), lote: rowLote(row) } : undefined;
    };

    const boosterMap = (kind: VaccineKind, minimumDose: number) => {
      const map: Record<number, VaccinationCardHistoryRow> = {};
      rows.forEach((row) => {
        if (kindOf(rowName(row)) !== kind) return;
        if (rowDose(row) < minimumDose) return;
        const age = ageMonthsAt(patient.data_nascimento, rowDate(row));
        if (age === null) {
          const index = Math.max(0, rowDose(row) - minimumDose);
          if (index < BOOSTER_ROWS.length) map[index] = row;
          return;
        }
        let best = 0;
        let bestDiff = Number.POSITIVE_INFINITY;
        BOOSTER_ROWS.forEach((item, index) => {
          const diff = Math.abs(age - item.months);
          if (diff < bestDiff) {
            bestDiff = diff;
            best = index;
          }
        });
        if (bestDiff <= 6) map[best] = row;
      });
      return map;
    };

    const vitaBoosters = boosterMap('vita', 2);
    const albendazolBoosters = boosterMap('albendazol', 1);

    const otherVaccines = rows
      .filter((row) => {
        const kind = kindOf(rowName(row));
        return kind === 'other' || kind === 'td_gestante';
      })
      .slice(0, 5)
      .map((row) => ({
        name: rowName(row),
        lote: rowLote(row),
        date: formatCardDate(rowDate(row)),
      }));

    return {
      findDose,
      findLatest,
      rowFor,
      vitaBoosters,
      albendazolBoosters,
      otherVaccines,
    };
  }, [patient.data_nascimento, history]);
}

const badgeTextColor = (color: StarColor) => (color === 'yellow' ? '#3D2C00' : '#FFFFFF');

interface VaccineCellProps {
  name: string;
  color: StarColor;
  doseLabel: string;
  date?: string;
  lote?: string;
  flex?: number;
  compact?: boolean;
  image?: string;
}

function VaccineCell({ name, color, doseLabel, date, lote, flex = 1, compact = false, image }: VaccineCellProps) {
  const p = STAR_PALETTE[color];
  return (
    <div className="vc-cell" style={{ flex }}>
      <div className="vc-vaccine-top">
        <StarMascot color={color} size={compact ? 27 : 31} className="vc-star" image={image} />
        <span
          className="vc-badge"
          style={{ background: p.fill, color: badgeTextColor(color), borderColor: p.stroke }}
        >
          {doseLabel}
        </span>
      </div>
      <div className="vc-vaccine-name" style={{ color: p.stroke }}>
        {name}
      </div>
      <div className="vc-lote">
        <span>Lote:</span> <b>{lote || '________'}</b>
      </div>
      <div className="vc-lote">
        <span>Data:</span> <b>{date || '__/__/20__'}</b>
      </div>
    </div>
  );
}

function BoosterItem({
  name,
  color,
  doseLabel,
  ageText,
  date,
  lote,
  image,
}: {
  name: string;
  color: StarColor;
  doseLabel: string;
  ageText: string;
  date?: string;
  lote?: string;
  image?: string;
}) {
  const p = STAR_PALETTE[color];
  return (
    <div className="vc-booster-item">
      <div className="vc-booster-head">
        <StarMascot color={color} size={25} image={image} />
        <span
          className="vc-badge vc-badge-small"
          style={{ background: p.fill, color: badgeTextColor(color), borderColor: p.stroke }}
        >
          {doseLabel}
        </span>
      </div>
      <div className="vc-booster-name" style={{ color: p.stroke }}>
        {name}
      </div>
      <div className="vc-booster-age">{ageText}</div>
      <div className="vc-booster-lote">
        Lote: <b>{lote || '________'}</b>
      </div>
      <div className="vc-booster-lote">
        Data: <b>{date || '__/__/20__'}</b>
      </div>
    </div>
  );
}

export default function VaccinationCard({ patient, history, id = 'vaccination-card-print' }: VaccinationCardProps) {
  const { findDose, findLatest, rowFor, vitaBoosters, albendazolBoosters, otherVaccines } = useCardData(patient, history);

  const bcg = rowFor('bcg', 1);
  const hepb = rowFor('hepb', 1);
  const polio1 = rowFor('polio', 1);
  const polio2 = rowFor('polio', 2);
  const polio3 = rowFor('polio', 3);
  const vpi1 = rowFor('vpi', 1);
  const vpi2 = rowFor('vpi', 2);
  const penta1 = rowFor('penta', 1);
  const penta2 = rowFor('penta', 2);
  const penta3 = rowFor('penta', 3);
  const pneumo1 = rowFor('pneumo', 1);
  const pneumo2 = rowFor('pneumo', 2);
  const pneumo3 = rowFor('pneumo', 3);
  const rota1 = rowFor('rota', 1);
  const rota2 = rowFor('rota', 2);
  const malaria1 = rowFor('malaria', 1);
  const malaria2 = rowFor('malaria', 2);
  const malaria3 = rowFor('malaria', 3);
  const malaria4 = rowFor('malaria', 4);
  const vita1 = rowFor('vita', 1);
  const sarampo1 = rowFor('sarampo', 1);
  const sarampo2 = rowFor('sarampo', 2);
  const febre1 = rowFor('febre', 1);

  const tdLatest = findLatest('td') || findLatest('td_gestante');
  const tdRow = tdLatest ? { date: rowDate(tdLatest), lote: rowLote(tdLatest) } : undefined;

  const fullName = String(patient.nome || '').trim() || 'â€”';
  const dob = formatCardDate(patient.data_nascimento) || '__/__/____';
  const sexo = patient.sexo === 'M' ? 'Masculino' : patient.sexo === 'F' ? 'Feminino' : 'â€”';

  return (
    <div className="vc-canvas" id={id}>
      <div className="vc-sheet">
        <div className="vc-banner">CARTÃƒO DE VACINAÃ‡ÃƒO</div>

        <div className="vc-ident">
          <div className="vc-ident-field vc-ident-name">
            <span className="vc-ident-label">Nome:</span>
            <span className="vc-ident-value">{fullName}</span>
          </div>
          <div className="vc-ident-field vc-ident-dob">
            <span className="vc-ident-label">Data de nascimento:</span>
            <span className="vc-ident-value vc-dob">{dob}</span>
          </div>
        </div>

        <div className="vc-meta">
          <span><b>BI:</b> {patient.numero_identificacao || 'â€”'}</span>
          <span><b>Sexo:</b> {sexo}</span>
          <span><b>ProvÃ­ncia:</b> {patient.provincia || 'â€”'}</span>
          <span><b>Contacto:</b> {patient.contacto_responsavel || patient.telefone || 'â€”'}</span>
          <span className="vc-meta-right">N.Âº {String(patient.id || 0).padStart(4, '0')}</span>
        </div>

        <div className="vc-main">
          <section className="vc-left">
            <div className="vc-section-title">CALENDÃRIO BÃSICO DE VACINAÃ‡ÃƒO DE ROTINA (Menor de 1 ano)</div>

            <div className="vc-calendar">
              <div className="vc-age-col">
                <div className="vc-age-cell vc-h-1">Ao<br />Nascer</div>
                <div className="vc-age-cell vc-h-2">Aos<br />2 meses</div>
                <div className="vc-age-cell vc-h-3">Aos<br />4 meses</div>
                <div className="vc-age-cell vc-h-4">Aos<br />5 meses</div>
                <div className="vc-age-cell vc-h-5">Aos<br />6 meses</div>
                <div className="vc-age-cell vc-h-6">Aos<br />9 meses</div>
              </div>

              <div className="vc-rows">
                <div className="vc-row vc-h-1">
                  <VaccineCell name="BCG" color="pink" doseLabel="zero dose" image="bcg" {...bcg} />
                  <VaccineCell name="Hepatite B" color="green" doseLabel="1.Âª dose Ãºnica" {...hepb} />
                  <div className="vc-warning">
                    <div className="vc-warning-title">ADVERTÃŠNCIA</div>
                    <div className="vc-warning-text">
                      NÃ£o administrar a 1.Âª dose de RotavÃ­rus apÃ³s 4 meses de idade nem a 2.Âª apÃ³s o 7.Âº mÃªs.
                    </div>
                  </div>
                </div>

                <div className="vc-row vc-h-2">
                  <VaccineCell name="PoliÃ³" color="blue" doseLabel="1.Âª dose" {...polio1} />
                  <VaccineCell name="Pentavalente" color="brown" doseLabel="1.Âª dose" {...penta1} />
                  <VaccineCell name="Pneumo" color="green" doseLabel="1.Âª dose" {...pneumo1} />
                  <VaccineCell name="RotavÃ­rus" color="teal" doseLabel="1.Âª dose" {...rota1} />
                </div>

                <div className="vc-row vc-h-3">
                  <VaccineCell name="PoliÃ³" color="blue" doseLabel="2.Âª dose" {...polio2} />
                  <VaccineCell name="PoliÃ³ - VPI" color="navy" doseLabel="1.Âª dose" {...vpi1} />
                  <VaccineCell name="Pentavalente" color="brown" doseLabel="2.Âª dose" {...penta2} />
                  <VaccineCell name="Pneumo" color="green" doseLabel="2.Âª dose" {...pneumo2} />
                  <VaccineCell name="RotavÃ­rus" color="teal" doseLabel="2.Âª dose" {...rota2} />
                </div>

                <div className="vc-row vc-h-4">
                  <VaccineCell name="MalÃ¡ria" color="magenta" doseLabel="1.Âª dose" {...malaria1} />
                  <div className="vc-cell vc-cell-empty" />
                  <div className="vc-cell vc-cell-empty" />
                  <div className="vc-cell vc-cell-empty" />
                </div>

                <div className="vc-row vc-h-5">
                  <VaccineCell name="PoliÃ³" color="blue" doseLabel="3.Âª dose" {...polio3} />
                  <VaccineCell name="Pentavalente" color="brown" doseLabel="3.Âª dose" {...penta3} />
                  <VaccineCell name="Pneumo" color="green" doseLabel="3.Âª dose" {...pneumo3} />
                  <VaccineCell name="MalÃ¡ria" color="magenta" doseLabel="2.Âª dose" {...malaria2} />
                  <VaccineCell name="Vitamina A" color="orange" doseLabel="1.Âª dose" {...vita1} />
                </div>

                <div className="vc-row vc-h-6">
                  <VaccineCell name="PoliÃ³ - VPI" color="navy" doseLabel="2.Âª dose" {...vpi2} />
                  <VaccineCell name="Sarampo/RubÃ©ola" color="red" doseLabel="1.Âª dose" {...sarampo1} />
                  <VaccineCell name="Febre Amarela" color="yellow" doseLabel="dose Ãºnica" {...febre1} />
                  <VaccineCell name="MalÃ¡ria" color="magenta" doseLabel="3.Âª dose" {...malaria3} />
                </div>
              </div>
            </div>

            <div className="vc-section-title vc-section-title-small vc-other-title">OUTRAS VACINAS / REFORÃ‡O</div>
            <table className="vc-table vc-other-table">
              <thead>
                <tr>
                  <th>Vacina</th>
                  <th>Lote</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, index) => {
                  const item = otherVaccines[index];
                  return (
                    <tr key={index}>
                      <td>{item?.name || ''}</td>
                      <td>{item?.lote || ''}</td>
                      <td>{item?.date || ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="vc-footer-note">
              Documento gerado electronicamente pelo sistema Vacina JáÃ¡ Â· MINSA Angola Â· Emitido em {todayLabel()}
            </div>
          </section>

          <aside className="vc-right">
            <div className="vc-info-box">
              A pessoa vacinada Ã© como uma casa com portas e janelas fechadas e a pessoa nÃ£o vacinada Ã© como uma casa
              com portas e janelas abertas. O vento, os mosquitos e as doenÃ§as podem entrar.
            </div>

            <div className="vc-section-title vc-section-title-small">
              VACINAÃ‡ÃƒO DE REFORÃ‡O / VITAMINA A DE REFORÃ‡O / ALBENDAZOL
            </div>

            <div className="vc-booster">
              <div className="vc-booster-left">
                <BoosterItem
                  name="Sarampo-RubÃ©ola"
                  color="red"
                  doseLabel="2.Âª dose"
                  ageText="Aos 15 meses aos 21 meses"
                  {...(sarampo2 || {})}
                />
                <BoosterItem
                  name="MalÃ¡ria"
                  color="magenta"
                  doseLabel="4.Âª dose"
                  ageText="Aos 21 meses"
                  {...(malaria4 || {})}
                />
                <BoosterItem
                  name="TÃ©tano/Difteria"
                  color="yellow"
                  doseLabel="ReforÃ§o"
                  ageText="Aos 5 anos"
                  {...(tdRow || {})}
                />
              </div>

              <div className="vc-booster-right">
                <table className="vc-table vc-booster-table">
                  <thead>
                    <tr>
                      <th>Aos</th>
                      <th>VITAMINA A DE REFORÃ‡O</th>
                      <th>ALBENDAZOL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BOOSTER_ROWS.map((row, index) => (
                      <tr key={row.label}>
                        <td className="vc-booster-age-cell">{row.label}</td>
                        <td>{formatCardDate(rowDate(vitaBoosters[index])) || '__/__/20__'}</td>
                        <td>{formatCardDate(rowDate(albendazolBoosters[index])) || '__/__/20__'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="vc-section-title vc-section-title-small">Registo de outras consultas mÃ©dicas</div>
            <table className="vc-table vc-consult-table">
              <thead>
                <tr>
                  <th className="vc-col-date">Data</th>
                  <th>IntercorrÃªncia</th>
                  <th>Tratamento</th>
                  <th className="vc-col-tech">TÃ©cnico</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td>__/__/20__</td>
                    <td />
                    <td />
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="vc-section-title vc-section-title-small vc-mosquito-title">ENTREGA DO MOSQUITEIRO</div>
            <table className="vc-table vc-mosquito-table">
              <thead>
                <tr>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td>__/__/20__</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </div>
      </div>
    </div>
  );
}

