import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Calendar,
  FileText,
  Users,
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronRight,
  Building2,
  Syringe,
  CheckCircle2,
} from 'lucide-react';

interface LandingProps {
  onEnter: () => void;
  onConsult: () => void;
}

const services = [
  {
    icon: Calendar,
    title: 'Calend\u00e1rio Nacional de Vacina\u00e7\u00e3o',
    description: 'Consulta do esquema vacinal por grupo et\u00e1rio, com acompanhamento das doses previstas pelo PAV.',
  },
  {
    icon: Users,
    title: 'Gest\u00e3o de Utentes',
    description: 'Registo e identifica\u00e7\u00e3o de utentes com valida\u00e7\u00e3o rigorosa do Bilhete de Identidade de Angola.',
  },
  {
    icon: Syringe,
    title: 'Registo de Vacina\u00e7\u00e3o',
    description: 'Controlo das doses administradas, lotes, datas e respons\u00e1vel t\u00e9cnico, com regras cl\u00ednicas aplicadas.',
  },
  {
    icon: FileText,
    title: 'Cart\u00e3o Digital de Vacina\u00e7\u00e3o',
    description: 'Cart\u00e3o visual imprim\u00edvel e dispon\u00edvel não sistema para consulta posterior, a qualquer momento.',
  },
  {
    icon: ShieldCheck,
    title: 'Controlo e Seguran\u00e7a',
    description: 'Perfis de acesso, valida\u00e7\u00f5es de elegibilidade e rastreabilidade das opera\u00e7\u00f5es não posto.',
  },
  {
    icon: Building2,
    title: 'Gest\u00e3o de Stock',
    description: 'Monitoriza\u00e7\u00e3o de frascos, lotes, validade e alertas de stock baixo para apoio \u00e0 decis\u00e3o.',
  },
];

const schedule = [
  { age: 'Ao nascer', vaccines: 'BCG \u00b7 Hepatite B' },
  { age: '2 meses', vaccines: 'P\u00f3lio (VPO) \u00b7 Pentavalente \u00b7 Pneumoc\u00f3cica \u00b7 Rotav\u00edrus' },
  { age: '4 meses', vaccines: 'P\u00f3lio (VPO) \u00b7 VPI \u00b7 Pentavalente \u00b7 Pneumoc\u00f3cica \u00b7 Rotav\u00edrus' },
  { age: '6 meses', vaccines: 'P\u00f3lio (VPO) \u00b7 Pentavalente \u00b7 Pneumoc\u00f3cica \u00b7 Mal\u00e1ria \u00b7 Vitamina A' },
  { age: '9 meses', vaccines: 'VPI \u00b7 Sarampo/Rub\u00e9ola \u00b7 Febre Amarela \u00b7 Mal\u00e1ria' },
  { age: '15 meses', vaccines: 'Sarampo/Rub\u00e9ola (2.\u00aa dose)' },
];

export default function Landing({ onEnter, onConsult }: LandingProps) {
  return (
    <div className="min-h-screen bg-[#F6F9FC] text-slate-900">
      {/* Top institutional bar */}
      <div className="bg-[#002F5C] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[11px] sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="font-semibold tracking-wide">Rep\u00fablica de Angola</span>
            <span className="hidden text-white/50 sm:inline">|</span>
            <span className="hidden text-white/80 sm:inline">Minist\u00e9rio da Sa\u00fade</span>
          </div>
          <div className="flex items-center gap-4 text-white/80">
            <span className="hidden items-center gap-1.5 md:inline-flex"><Phone size={12} /> Linha de Sa\u00fade: 150</span>
            <span className="hidden items-center gap-1.5 lg:inline-flex"><Clock size={12} /> Atendimento institucional</span>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              <img src="/logo.jpeg" alt="Vacina J\u00e1" className="h-10 w-10 object-contain" />
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-[#002F5C]">VACINA J\u00c1</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Sistema Nacional de Vacina\u00e7\u00e3o</p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
            <a href="#programa" className="hover:text-[#002F5C] transition-colors">Programa</a>
            <a href="#servicos" className="hover:text-[#002F5C] transition-colors">Servi\u00e7os</a>
            <a href="#calendario" className="hover:text-[#002F5C] transition-colors">Calend\u00e1rio</a>
            <a href="#contactos" className="hover:text-[#002F5C] transition-colors">Contactos</a>
          </nav>

          <button
            onClick={onEnter}
            className="inline-flex items-center gap-2 rounded-md bg-[#002F5C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00457A]"
          >
            Aceder ao Sistema <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="programa" className="relative overflow-hidden border-b border-[#D7E5F2] bg-gradient-to-br from-[#EAF2FA] via-[#F4F8FC] to-[#FBFDFE]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,47,92,0.07),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(11,107,74,0.05),transparent_40%)]" />
        <div className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-[#002F5C]/[0.03]" />
        <div className="absolute right-24 -bottom-10 h-40 w-40 rounded-full bg-[#C8960C]/[0.06]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20 lg:items-center">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#002F5C]/12 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#002F5C] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8960C]" />
              Programa Ampliado de Vacina\u00e7\u00e3o
            </p>
            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#002F5C] sm:text-5xl">
              Gest\u00e3o de vacina\u00e7\u00e3o com rigor, rastreabilidade e servi\u00e7o ao cidad\u00e3o.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
              O Vacina J\u00e1 apoia os postos de vacina\u00e7\u00e3o não registo de utentes, administra\u00e7\u00e3o de vacinas,
              controlo de stock e emiss\u00e3o do cart\u00e3o digital de vacina\u00e7\u00e3o, em conformidade com as orienta\u00e7\u00f5es
              do Minist\u00e9rio da Sa\u00fade de Angola.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={onConsult}
                className="inline-flex items-center gap-2 rounded-md bg-[#002F5C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00457A]"
              >
                Consultar Cart\u00e3o de Vacina\u00e7\u00e3o <ArrowRight size={16} />
              </button>
              <button
                onClick={onEnter}
                className="inline-flex items-center gap-2 rounded-md border border-[#002F5C]/20 bg-white/80 px-6 py-3 text-sm font-semibold text-[#002F5C] transition-colors hover:bg-white"
              >
                Aceder ao Sistema <ChevronRight size={16} />
              </button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { value: '14', label: 'Vacinas não calend\u00e1rio' },
                { value: '100%', label: 'Valida\u00e7\u00e3o de dados' },
                { value: 'Digital', label: 'Cart\u00e3o imprim\u00edvel' },
              ].map((item) => (
                <div key={item.label} className="border-l-2 border-[#C8960C] pl-4">
                  <p className="text-2xl font-black text-[#002F5C]">{item.value}</p>
                  <p className="mt-1 text-xs font-medium leading-5 text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#D7E5F2] bg-white/90 p-6 shadow-sm backdrop-blur lg:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6EEF5] pb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">Informa\u00e7\u00e3o institucional</p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">Compromisso com a sa\u00fade p\u00fablica</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#002F5C]/6 text-[#002F5C]">
                <ShieldCheck size={24} />
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {[
                'Registo seguro e rastre\u00e1vel das vacina\u00e7\u00f5es administradas.',
                'Valida\u00e7\u00e3o rigorosa do BI angolanão e identifica\u00e7\u00e3o do utente.',
                'Regras cl\u00ednicas aplicadas para proteger grupos eleg\u00edveis.',
                'Cart\u00e3o de vacina\u00e7\u00e3o dispon\u00edvel para impress\u00e3o e consulta posterior.',
              ].map((text) => (
                <div key={text} className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-[#0A7A3B]" />
                  <p className="text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-lg bg-[#F3F8FC] border border-[#D7E5F2] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Acesso reservado</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                O acesso ao sistema \u00e9 destinado a profissionais autorizados do posto de vacina\u00e7\u00e3o.
              </p>
              <button
                onClick={onEnter}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#002F5C] hover:text-[#00457A]"
              >
                Aceder com credenciais <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-[#D7E5F2] bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            { icon: ShieldCheck, title: 'Dados validados', desc: 'Regras cl\u00ednicas e valida\u00e7\u00e3o rigorosa do BI angolano.' },
            { icon: Building2, title: 'Uso institucional', desc: 'Fluxo pensado para postos e equipas de vacina\u00e7\u00e3o.' },
            { icon: FileText, title: 'Registo rastre\u00e1vel', desc: 'Hist\u00f3rico de doses e cart\u00e3o de vacina\u00e7\u00e3o consult\u00e1vel.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services */}
      <section id="servicos" className="bg-[#F3F7FB] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Servi\u00e7os</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Funcionalidades ao servi\u00e7o do Programa de Vacina\u00e7\u00e3o</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Uma plataforma pr\u00e1tica para apoiar o registo, a consulta e a gest\u00e3o di\u00e1ria das actividades de vacina\u00e7\u00e3o.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.title} className="rounded-lg border border-[#DCE8F3] bg-[#FAFCFE] p-6 shadow-sm hover:shadow-md hover:bg-white transition-all">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section id="calendario" className="border-y border-[#D7E5F2] bg-[#EEF4FA] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_420px] lg:items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Calend\u00e1rio</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Esquema nacional de vacina\u00e7\u00e3o infantil</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Refer\u00eancia resumida do calend\u00e1rio aplicado não sistema. O registo não Vacina J\u00e1 respeita as regras de idade, doses e elegibilidade.
            </p>

            <div className="mt-8 overflow-hidden rounded-lg border border-[#D7E5F2] bg-white">
              {schedule.map((item, i) => (
                <div key={item.age} className={`grid gap-2 px-5 py-4 sm:grid-cols-[140px_1fr] sm:items-center ${i !== 0 ? 'border-t border-slate-100' : ''}`}>
                  <p className="text-sm font-bold text-[#002F5C]">{item.age}</p>
                  <p className="text-sm leading-6 text-slate-600">{item.vaccines}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              * Resumo informativo. A aplica\u00e7\u00e3o das vacinas deve seguir as normas e orienta\u00e7\u00f5es oficiais do Minist\u00e9rio da Sa\u00fade.
            </p>
          </div>

          <div className="rounded-lg border border-[#002F5C]/10 bg-[#002F5C] p-7 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Consulta ao cidad\u00e3o</p>
            <h3 className="mt-3 text-2xl font-black tracking-tight">Consulte o cart\u00e3o de vacina\u00e7\u00e3o pelo BI</h3>
            <p className="mt-4 text-sm leading-7 text-white/75">
              O utente pode consultar o seu cart\u00e3o de vacina\u00e7\u00e3o informando o n\u00famero do Bilhete de Identidade, de forma simples e segura.
            </p>
            <button
              onClick={onConsult}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#002F5C] transition-colors hover:bg-slate-100"
            >
              Consultar Cart\u00e3o de Vacina\u00e7\u00e3o <ArrowRight size={16} />
            </button>
            <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm text-white/75">
              <div className="flex items-center gap-3"><ShieldCheck size={16} className="text-[#D7B04A]" /> Valida\u00e7\u00e3o do BI angolano</div>
              <div className="flex items-center gap-3"><FileText size={16} className="text-[#D7B04A]" /> Cart\u00e3o visual pronto para impress\u00e3o</div>
              <div className="flex items-center gap-3"><Clock size={16} className="text-[#D7B04A]" /> Consulta dispon\u00edvel a qualquer momento</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact / CTA */}
      <section id="contactos" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Contactos</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Informa\u00e7\u00e3o e apoio institucional</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
              Para acesso ao sistema, esclarecimentos operacionais ou apoio ao registo, contacte a equipa respons\u00e1vel pelo posto.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]"><MapPin size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Localiza\u00e7\u00e3o</p>
                  <p className="mt-1 text-sm text-slate-600">Luanda, Angola</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]"><Phone size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Telefone</p>
                  <p className="mt-1 text-sm text-slate-600">Linha de Sa\u00fade: 150</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]"><Mail size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Email</p>
                  <p className="mt-1 text-sm text-slate-600">suporte@vacinaja.gov.ao</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F7FAFD] p-8">
            <h3 className="text-xl font-bold text-slate-900">Acesso ao sistema</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              \u00c1Área reservada para profissionais autorizados. O acesso permite registar utentes, administrar vacinas, gerir stock e emitir cart\u00f5es de vacina\u00e7\u00e3o.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={onEnter}
                className="inline-flex items-center gap-2 rounded-md bg-[#002F5C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00457A]"
              >
                Aceder ao Sistema <ArrowRight size={16} />
              </button>
              <button
                onClick={onConsult}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[#002F5C]/30 hover:text-[#002F5C]"
              >
                Consultar cart\u00e3o <ChevronRight size={16} />
              </button>
            </div>
            <div className="mt-8 border-t border-slate-200 pt-5 text-xs leading-6 text-slate-500">
              Ao utilizar o sistema, os profissionais devem cumprir as normas internas de prote\u00e7\u00e3o de dados e as orienta\u00e7\u00f5es do Programa Ampliado de Vacina\u00e7\u00e3o.
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D7E5F2] bg-[#EDF3F8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/logo.jpeg" alt="Vacina J\u00e1" className="h-8 w-8 rounded object-contain" />
            <div>
              <p className="font-semibold text-slate-700">Vacina J\u00e1</p>
              <p className="text-xs">Sistema Nacional de Vacina\u00e7\u00e3o</p>
            </div>
          </div>
          <p className="text-xs">\u00a9 {new Date().getFullYear()} Vacina J\u00e1. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
