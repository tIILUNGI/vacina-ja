import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import VaccinationCard, {
  VaccinationCardHistoryRow,
  VaccinationCardPatient,
} from './VaccinationCard';
import CardScaler from './CardScaler';
import { printVaccinationCard } from '../utils/printCard';

interface VaccinationCardModalProps {
  patient: VaccinationCardPatient;
  history: VaccinationCardHistoryRow[];
  onClose: () => void;
  autoPrint?: boolean;
}

export default function VaccinationCardModal({ patient, history, onClose, autoPrint = false }: VaccinationCardModalProps) {
  const cardId = 'vaccination-card-print';

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    if (autoPrint) {
      const timer = window.setTimeout(() => printVaccinationCard(cardId), 400);
      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', onKeyDown);
      };
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [autoPrint, onClose]);

  return (
    <div className="vc-modal-overlay" role="dialog" aria-modal="true" aria-label="Cartão de Vacinação">
      <div className="vc-modal-panel">
        <div className="vc-modal-toolbar vc-no-print">
          <div className="min-w-0">
            <h2 className="text-base font-black text-slate-900 leading-tight">Cartão de Vacinação</h2>
            <p className="text-xs text-slate-500 truncate">
              {patient.nome} · {patient.numero_identificacao || 'Sem BI'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => printVaccinationCard(cardId)}
              className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-brand-primary-dark transition-colors"
            >
              <Printer size={15} /> Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="vc-modal-hint vc-no-print">
          O cartão fica guardado não sistema através do histórico de vacinação. Na janela de impressão escolha
          <strong> “Guardar como PDF”</strong> para arquivar ou enviar por email.
        </div>

        <CardScaler>
          <VaccinationCard patient={patient} history={history} id={cardId} />
        </CardScaler>
      </div>
    </div>
  );
}
