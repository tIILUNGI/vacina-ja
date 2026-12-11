import React, { useState } from 'react';
import { Search, ArrowLeft, AlertCircle, ShieldCheck, Printer, CreditCard } from 'lucide-react';
import VaccinationCard, { VaccinationCardHistoryRow, VaccinationCardPatient } from '../components/VaccinationCard';
import CardScaler from '../components/CardScaler';
import { printVaccinationCard } from '../utils/printCard';
import { validateAngolanBI } from '../utils/angola';

const normalizeBI = (v: string) => v.replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(0, 14);
const formatBI = (v: string) => normalizeBI(v);

interface ConsultaCartaoProps {
  onBack: () => void;
  onEnter: () => void;
}

type ApiResult = {
  patient: VaccinationCardPatient;
  history: VaccinationCardHistoryRow[];
};

function getApiBaseUrl(): string {
  // @ts-ignore
  const raw = import.meta.env.VITE_API_BASE_URL || (import.meta.env.API_BASE_URL as string) || '';
  return String(raw).trim().replace(/\/+$/, '');
}

export default function ConsultaCartao({ onBack, onEnter }: ConsultaCartaoProps) {
  const [bi, setBi] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ApiResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const check = validateAngolanBI(bi);
    if (!check.ok) {
      setError(check.error || 'Número do bilhete incorrecto.');
      return;
    }

    const normalized = normalizeBI(bi);
    setLoading(true);
    try {
      const base = getApiBaseUrl();
      const url = `${base}/api/public/cartao/${encodeURIComponent(normalized)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) {
        setError((data as any)?.error || 'Não foi possível consultar o cartão.');
        return;
      }
      setResult({ patient: data.patient, history: Array.isArray(data.history) ? data.history : [] });
    } catch {
      setError('Erro de comunicação. Verifique a ligação e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] text-slate-900">
      <div className="bg-[#002F5C] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[11px] sm:px-6 lg:px-8">
          <span className="font-semibold tracking-wide">República de Angola</span>
          <span className="text-white/75">Programa Nacional de Vacinação</span>
        </div>
      </div>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              <img src="/logo.jpeg" alt="Vacina Jááá" className="h-10 w-10 object-contain" />
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-[#002F5C]">VACINA JÁÁÁ</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Consulta de Cartão</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#002F5C]">
              <ArrowLeft size={16} /> Voltar ao site
            </button>
            <button onClick={onEnter} className="hidden sm:inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#002F5C]/30 hover:text-[#002F5C]">
              ÁÁÁÁrea reservada
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-[#D7E5F2] bg-gradient-to-br from-[#EAF2FA] via-[#F4F8FC] to-[#FBFDFE]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]/70">Consulta pública</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-[#002F5C]">Consultar cartão de vacinação</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Introduza o número do Bilhete de Identidade para consultar as informações de vacinação registadas não sistema.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">        <div className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr] lg:items-start">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="bi" className="block text-sm font-semibold text-slate-700">
                  Número do Bilhete de Identidade
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Formato: 9 dígitos + 2 letras + 3 dígitos (ex.: 006151112LA041).
                </p>
                <div className="relative mt-3">
                  <input
                    id="bi"
                    value={bi}
                    onChange={(e) => {
                      setBi(formatBI(e.target.value));
                      setError('');
                    }}
                    placeholder="000000000LA000"
                    className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 pr-11 text-sm font-monão tracking-wider text-slate-900 outline-none transition focus:border-[#002F5C] focus:ring-2 focus:ring-[#002F5C]/10"
                    maxLength={14}
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <CreditCard size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#002F5C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00457A] disabled:opacity-60"
              >
                <Search size={16} />
                {loading ? 'A consultar...' : 'Consultar cartão'}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Uso responsável</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    A consulta é feita pelo número do BI. Apenas o registo correspondente é apresentado.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            {!result && !loading && (
              <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <CreditCard size={24} />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-slate-900">Nenhuma consulta realizada</p>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Introduza o BI para visualizar o cartão e o histórico de vacinação.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-slate-200 bg-white p-8">
                <div className="text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#002F5C] border-t-transparent" />
                  <p className="mt-4 text-sm font-medium text-slate-600">A consultar o registo...</p>
                </div>
              </div>
            )}

            {result && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-emerald-900">Registo encontrado</p>
                    <p className="text-xs text-emerald-800">{result.patient.nome} · {result.history.length} dose(s) registada(s)</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => printVaccinationCard('vaccination-card-public')}
                    className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-emerald-900 border border-emerald-200 hover:bg-emerald-100"
                  >
                    <Printer size={16} /> Imprimir / Guardar PDF
                  </button>
                </div>

                <div className="overflow-auto rounded-xl border border-slate-200 bg-white p-3">
                  <CardScaler>
                    <VaccinationCard
                      patient={result.patient}
                      history={result.history}
                      id="vaccination-card-public"
                    />
                  </CardScaler>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
