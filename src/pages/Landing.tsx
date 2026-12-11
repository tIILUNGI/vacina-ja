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
    title: 'Calendário Nacional de Vacinação',
    description: 'Consulta do esquema vacinal por grupo etário, com acompanhamento das doses previstas pelo PAV.',
  },
  {
    icon: Users,
    title: 'Gestão de Utentes',
    description: 'Registo e identificação de utentes com validação rigorosa do Bilhete de Identidade de Angola.',
  },
  {
    icon: Syringe,
    title: 'Registo de Vacinação',
    description: 'Controlo das doses administradas, lotes, datas e responsável técnico, com regras clínicas aplicadas.',
  },
  {
    icon: FileText,
    title: 'Cartão Digital de Vacinação',
    description: 'Cartão visual imprimível e disponível no sistema para consulta posterior, a qualquer momento.',
  },
  {
    icon: ShieldCheck,
    title: 'Controlo e Segurança',
    description: 'Perfis de acesso, validações de elegibilidade e rastreabilidade das operações no posto.',
  },
  {
    icon: Building2,
    title: 'Gestão de Stock',
    description: 'Monitorização de frascos, lotes, validade e alertas de stock baixo para apoio à decisão.',
  },
];

const schedule = [
  { age: 'Ao nascer', vaccines: 'BCG · Hepatite B' },
  { age: '2 meses', vaccines: 'Pólio (VPO) · Pentavalente · Pneumocócica · Rotavírus' },
  { age: '4 meses', vaccines: 'Pólio (VPO) · VPI · Pentavalente · Pneumocócica · Rotavírus' },
  { age: '6 meses', vaccines: 'Pólio (VPO) · Pentavalente · Pneumocócica · Malária · Vitamina A' },
  { age: '9 meses', vaccines: 'VPI · Sarampo/Rubéola · Febre Amarela · Malária' },
  { age: '15 meses', vaccines: 'Sarampo/Rubéola (2.ª dose)' },
];

export default function Landing({ onEnter, onConsult }: LandingProps) {
  return (
    <div className="min-h-screen bg-[#F6F9FC] text-slate-900">
      {/* Top institutional bar */}
      <div className="bg-[#002F5C] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[11px] sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="font-semibold tracking-wide">República de Angola</span>
            <span className="hidden text-white/50 sm:inline">|</span>
            <span className="hidden text-white/80 sm:inline">Ministério da Saúde</span>
          </div>
          <div className="flex items-center gap-4 text-white/80">
            <span className="hidden items-center gap-1.5 md:inline-flex"><Phone size={12} /> Linha de Saúde: 150</span>
            <span className="hidden items-center gap-1.5 lg:inline-flex"><Clock size={12} /> Atendimento institucional</span>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              <img src="/logo.jpeg" alt="Vacina Já" className="h-10 w-10 object-contain" />
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-[#002F5C]">VACINA JÁ</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Sistema Nacional de Vacinação</p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
            <a href="#programa" className="hover:text-[#002F5C] transition-colors">Programa</a>
            <a href="#servicos" className="hover:text-[#002F5C] transition-colors">Serviços</a>
            <a href="#calendario" className="hover:text-[#002F5C] transition-colors">Calendário</a>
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
              Programa Ampliado de Vacinação
            </p>
            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#002F5C] sm:text-5xl">
              Gestão de vacinação com rigor, rastreabilidade e serviço ao cidadão.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
              O Vacina Já apoia os postos de vacinação no registo de utentes, administração de vacinas,
              controlo de stock e emissão do cartão digital de vacinação, em conformidade com as orientações
              do Ministério da Saúde de Angola.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={onConsult}
                className="inline-flex items-center gap-2 rounded-md bg-[#002F5C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00457A]"
              >
                Consultar Cartão de Vacinação <ArrowRight size={16} />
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
                { value: '14', label: 'Vacinas não calendário' },
                { value: '100%', label: 'Validação de dados' },
                { value: 'Digital', label: 'Cartão imprimível' },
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
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">Informação institucional</p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">Compromisso com a saúde pública</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#002F5C]/6 text-[#002F5C]">
                <ShieldCheck size={24} />
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {[
                'Registo seguro e rastreável das vacinações administradas.',
                'Validação rigorosa do BI angolano e identificação do utente.',
                'Regras clínicas aplicadas para proteger grupos elegíveis.',
                'Cartão de vacinação disponível para impressão e consulta posterior.',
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
                O acesso ao sistema é destinado a profissionais autorizados do posto de vacinação.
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
            { icon: ShieldCheck, title: 'Dados validados', desc: 'Regras clínicas e validação rigorosa do BI angolano.' },
            { icon: Building2, title: 'Uso institucional', desc: 'Fluxo pensado para postos e equipas de vacinação.' },
            { icon: FileText, title: 'Registo rastreável', desc: 'Histórico de doses e cartão de vacinação consultável.' },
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
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Serviços</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Funcionalidades ao serviço do Programa de Vacinação</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Uma plataforma prática para apoiar o registo, a consulta e a gestão diária das actividades de vacinação.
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
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Calendário</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Esquema nacional de vacinação infantil</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Referência resumida do calendário aplicado no sistema. O registo no Vacina Já respeita as regras de idade, doses e elegibilidade.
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
              * Resumo informativo. A aplicação das vacinas deve seguir as normas e orientações oficiais do Ministério da Saúde.
            </p>
          </div>

          <div className="rounded-lg border border-[#002F5C]/10 bg-[#002F5C] p-7 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Consulta ao cidadão</p>
            <h3 className="mt-3 text-2xl font-black tracking-tight">Consulte o cartão de vacinação pelo BI</h3>
            <p className="mt-4 text-sm leading-7 text-white/75">
              O utente pode consultar o seu cartão de vacinação informando o número do Bilhete de Identidade, de forma simples e segura.
            </p>
            <button
              onClick={onConsult}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#002F5C] transition-colors hover:bg-slate-100"
            >
              Consultar Cartão de Vacinação <ArrowRight size={16} />
            </button>
            <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm text-white/75">
              <div className="flex items-center gap-3"><ShieldCheck size={16} className="text-[#D7B04A]" /> Validação do BI angolano</div>
              <div className="flex items-center gap-3"><FileText size={16} className="text-[#D7B04A]" /> Cartão visual pronto para impressão</div>
              <div className="flex items-center gap-3"><Clock size={16} className="text-[#D7B04A]" /> Consulta disponível a qualquer momento</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact / CTA */}
      <section id="contactos" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#002F5C]">Contactos</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Informação e apoio institucional</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
              Para acesso ao sistema, esclarecimentos operacionais ou apoio ao registo, contacte a equipa responsável pelo posto.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]"><MapPin size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Localização</p>
                  <p className="mt-1 text-sm text-slate-600">Luanda, Angola</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#002F5C]/6 text-[#002F5C]"><Phone size={18} /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Telefone</p>
                  <p className="mt-1 text-sm text-slate-600">Linha de Saúde: 150</p>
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
              ÁÁrea reservada para profissionais autorizados. O acesso permite registar utentes, administrar vacinas, gerir stock e emitir cartões de vacinação.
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
                Consultar cartão <ChevronRight size={16} />
              </button>
            </div>
            <div className="mt-8 border-t border-slate-200 pt-5 text-xs leading-6 text-slate-500">
              Ao utilizar o sistema, os profissionais devem cumprir as normas internas de proteção de dados e as orientações do Programa Ampliado de Vacinação.
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D7E5F2] bg-[#EDF3F8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/logo.jpeg" alt="Vacina Já" className="h-8 w-8 rounded object-contain" />
            <div>
              <p className="font-semibold text-slate-700">Vacina Já</p>
              <p className="text-xs">Sistema Nacional de Vacinação</p>
            </div>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} Vacina Já. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
