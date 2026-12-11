import React, { useState, useEffect } from 'react';
import {
  Home,
  Users,
  Syringe,
  Package,
  Bell,
  BarChart3,
  Plus,
  Search,
  ChevronRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Menu,
  X,
  LogOut,
  UserPlus,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Star,
  Heart,
  Stethoscope,
  User,
  Mail,
  IdCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { initializeLocalStorage, getCurrentSession, clearSession, authenticateUser, registerUser } from './utils/localStorage';
import apiFetch from './utils/api';

// Pages
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Vaccinate from './pages/Vaccinate';
import Stock from './pages/Stock';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Cards from './pages/Cards';
import Landing from './pages/Landing';
import ConsultaCartao from './pages/ConsultaCartao';

type Page = 'dashboard' | 'patients' | 'vaccinate' | 'cards' | 'stock' | 'alerts' | 'reports' | 'settings' | 'profile';

interface User {
  id: number;
  username: string;
  role: 'admin' | 'medico' | 'enfermeiro' | 'laboratorio';
  nome_completo: string;
  profile_picture?: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

function getRoute(): 'site' | 'app' | 'consultar' {
  const path = window.location.pathname.toLowerCase();
  if (path === '/consultar' || path.startsWith('/consultar/')) return 'consultar';
  if (path === '/app' || path.startsWith('/app/') || path === '/login' || path === '/entrar') return 'app';
  return 'site';
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [loginMode, setLoginMode] = useState<'login' | 'forgot' | 'first-access' | 'register'>('login');
  const [tempUsername, setTempUsername] = useState('');
  const [route, setRoute] = useState<'site' | 'app' | 'consultar'>(getRoute());

  useEffect(() => {
    const onPop = () => setRoute(getRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goToApp = () => {
    window.history.pushState({}, '', '/app');
    setRoute('app');
  };

  const goToSite = () => {
    window.history.pushState({}, '', '/');
    setRoute('site');
  };

  const goToConsultar = () => {
    window.history.pushState({}, '', '/consultar');
    setRoute('consultar');
  };

  // Detect unexpected full reloads
  useEffect(() => {
    console.log('[App] mount', Date.now());
    const onBeforeUnload = () => console.log('[App] beforeunload', Date.now());
    const onError = (e: ErrorEvent) => {
      console.log('[App] window error', e.message, 'at', e.filename, ':', e.lineno);
    };
    const onUnhandledRejection = (e: PromiseRejectionEvent) => {
      console.log('[App] unhandled rejection', e.reason);
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      console.log('[App] unmount', Date.now());
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  // Initialize local storage and check session on mount
  useEffect(() => {
    let mounted = true;
    initializeLocalStorage(); // Initialize default data
    
    try {
      const savedUser = getCurrentSession();
      if (mounted && savedUser) {
        setUser(savedUser);
        fetchNotifications(savedUser.id);
      }
    } catch (e) {
      console.error('Error loading user from localStorage:', e);
      localStorage.removeItem('vacina_ja_user');
    }
    return () => { mounted = false; };
  }, []);

  const fetchNotifications = async (userId: number) => {
    try {
      const res = await apiFetch(`/api/notifications/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const { username, password } = Object.fromEntries(formData);
    setLoginError('');

    const hasBackend = !!(import.meta as any).env?.VITE_API_BASE_URL || !!(import.meta as any).env?.API_BASE_URL;

    // Quando backend está configurado (produção/Vercel+Render), autenticar via API.
    if (hasBackend) {
      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setUser(data);
          localStorage.setItem('vacina_ja_user', JSON.stringify(data));
          setLoginError('');
          return;
        }
        setLoginError((data as any).error || 'Utilizador ou palavra-passe incorretos.');
        return;
      } catch (err) {
        setLoginError('Nao foi possivel ligar ao servidor.');
        return;
      }
    }

    // Modo offline/local (sem backend configurado)
    try {
      const localUser = authenticateUser(username as string, password as string);
      if (localUser) {
        setUser(localUser);
        localStorage.setItem('vacina_ja_user', JSON.stringify(localUser));
        setLoginError('');
        return;
      }
      setLoginError('Utilizador ou palavra-passe incorretos.');
    } catch (err) {
      console.error('Local auth error:', err);
      setLoginError('Erro ao autenticar localémente.');
    }
  };

  const handleNavigate = (page: Page, patientId?: number) => {
    setActivePage(page);
    if (patientId) {
      setSelectedPatientId(patientId);
    }
    if (window.innerWidth < 1024) setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('vacina_ja_user');
    clearSession();
    goToSite();
  };

  const markNotificationRead = async (id: number) => {
    try {
      await apiFetch(`/api/notifications/read/${id}`, { method: 'PUT' });
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const loginTitles: Record<typeof loginMode, string> = {
    login: 'Acesso ao Sistema',
    forgot: 'Recuperar Palavra-passe',
    'first-access': 'Primeiro Acesso',
    register: 'Registo de Utilizador',
  };

  if (!user) {
    if (route === 'consultar') {
      return <ConsultaCartao onBack={goToSite} onEnter={goToApp} />;
    }
    if (route === 'site') {
      return <Landing onEnter={goToApp} onConsult={goToConsultar} />;
    }
    return (
      <div className="min-h-screen flex">
        {/* Painel institucional — MINSA */}
        <div className="login-panel-left">
          <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
            <div className="absolute top-20 -right-20 w-80 h-80 rounded-full border-[40px] border-white" />
            <div className="absolute bottom-10 -left-10 w-60 h-60 rounded-full border-[30px] border-white" />
          </div>

          <div className="relative z-10 p-10 xl:p-14 flex flex-col h-full">
            <div className="flex items-center gap-4 mb-10">
              <img src="/minsa.png" alt="MINSA" className="h-16 w-auto object-contain" />
              <div className="h-10 w-px bg-white/20" />
              <img src="/insignia.png" alt="República de Angola" className="h-16 w-auto object-contain" />
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-md">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
                  <img src="/logo.jpeg" alt="Vacina Já" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Vacina Já</h1>
                  <p className="text-white/70 text-sm mt-0.5">Sistema de Gestão de Vacinação</p>
                </div>
              </div>

              <p className="text-lg text-white/90 leading-relaxed mb-8">
                Plataforma oficial para registo, acompanhamento e gestão de vacinação nos postos de saúde de Angola.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Seguro e Confiável</p>
                    <p className="text-white/60 text-xs mt-0.5">Dados protegidos conforme normas do MINSA</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Syringe size={16} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Gestão Integrada</p>
                    <p className="text-white/60 text-xs mt-0.5">Pacientes, stock, relatórios e alertas num só lugar</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Stethoscope size={16} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Funciona Offline</p>
                    <p className="text-white/60 text-xs mt-0.5">Operação contínua mesmo sem ligação à internet</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/20 pt-6 mt-8">
              <p className="text-xs text-white/50 leading-relaxed">
                República de Angola · Ministério da Saúde
              </p>
              <p className="text-xs text-white/40 mt-1">
                Sistema de Vacinação Nacional
              </p>
            </div>
          </div>
        </div>

        {/* Painel de autenticação */}
        <div className="login-panel-right">
          <div className="lg:hidden flex items-center gap-3 mb-8 self-start">
            <img src="/minsa.png" alt="MINSA" className="h-10 w-auto object-contain" />
            <div className="h-6 w-px bg-slate-300" />
            <img src="/logo.jpeg" alt="Vacina Já" className="h-8 w-8 object-contain rounded" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="login-form-card"
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-800">{loginTitles[loginMode]}</h2>
              <p className="text-sm text-slate-500 mt-1">
                {loginMode === 'login'
                  ? 'Introduza as suas credenciais para aceder ao sistema.'
                  : 'Preencha os campos abaixo para continuar.'}
              </p>
            </div>

            {loginMode === 'login' && (
              <form className="space-y-4 text-left" onSubmit={handleLogin}>
                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-rose-50 text-rose-700 text-sm rounded-md border border-rose-200 flex items-center gap-2"
                  >
                    <AlertCircle size={18} />
                    <span className="font-medium">{loginError}</span>
                  </motion.div>
                )}

                <div>
                  <label className="form-label">Utilizador</label>
                  <div className="input-group">
                    <span className="input-icon"><User size={18} /></span>
                    <input
                      name="username"
                      required
                      className="input-field"
                      placeholder="ex: enfermeiro"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Palavra-passe</label>
                  <div className="input-group has-action-right">
                    <span className="input-icon"><Lock size={18} /></span>
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="input-field"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="input-action-right"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm pt-1">
                  <button type="button" onClick={() => setLoginMode('forgot')} className="text-brand-primary hover:text-brand-primary-dark font-medium">
                    Esqueci a palavra-passe
                  </button>
                  <button type="button" onClick={() => setLoginMode('first-access')} className="text-brand-primary hover:text-brand-primary-dark font-medium">
                    Primeiro acesso
                  </button>
                </div>

                <button type="submit" className="btn-primary w-full py-3 mt-2">
                  Entrar não Sistema
                </button>

                <div className="text-center pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => setLoginMode('register')} className="text-sm text-slate-500 hover:text-brand-primary font-medium mt-3">
                    Criar nova conta
                  </button>
                </div>
              </form>
            )}

            {loginMode === 'forgot' && (
              <ForgotPasswordForm onBack={() => setLoginMode('login')} />
            )}

            {loginMode === 'first-access' && (
              <FirstAccessForm onBack={() => setLoginMode('login')} onSuccess={(username) => { setTempUsername(username); setLoginMode('login'); }} />
            )}

            {false && loginMode === 'register' && (
              <RegisterForm onBack={() => setLoginMode('login')} />
            )}
          </motion.div>

          <div className="mt-6 flex flex-col items-center gap-2">
            <button type="button" onClick={goToSite} className="text-sm font-medium text-slate-500 hover:text-brand-primary transition-colors">
              ← Voltar ao site institucional
            </button>
            <p className="text-xs text-slate-400 text-center max-w-md">
              © {new Date().getFullYear()} Ministério da Saúde · República de Angola
            </p>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'patients', label: 'Pacientes', icon: Users },
    { id: 'vaccinate', label: 'Vacinar', icon: Syringe },
    { id: 'cards', label: 'Cartões', icon: IdCard },
    { id: 'stock', label: 'Estoque', icon: Package },
    { id: 'alerts', label: 'Alertas', icon: Bell },
    { id: 'reports', label: 'Relatórios', icon: BarChart3 },
    { id: 'profile', label: 'Perfil', icon: User },
    ...(user?.role === 'admin' ? [{ id: 'settings', label: 'Configurações', icon: Lock }] : []),
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard onNavigate={handleNavigate} />;
      case 'patients': return <Patients />;
      case 'vaccinate': return <Vaccinate patientId={selectedPatientId} onComplete={() => setSelectedPatientId(null)} />;
      case 'cards': return <Cards />;
      case 'stock': return <Stock />;
      case 'alerts': return <Alerts />;
      case 'reports': return <Reports />;
      case 'profile': return <Profile onNavigate={handleNavigate} />;
      case 'settings': return <Settings />;
      default: return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-brand-bg relative">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar institucional */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64' : 'w-[68px]'
        } bg-sidebar transition-all duration-300 flex flex-col fixed h-full z-[70] ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Branding */}
        <div className={`px-4 py-5 border-b border-white/10 ${!isSidebarOpen ? 'flex justify-center' : ''}`}>
          <div className={`flex items-center gap-3 ${!isSidebarOpen ? 'justify-center' : ''}`}>
            <div className="w-10 h-10 bg-white rounded-md flex-shrink-0 flex items-center justify-center overflow-hidden">
              <img src="/logo.jpeg" alt="Vacina Já" className="w-7 h-7 object-contain" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-sm text-white truncate">Vacina Já</span>
                <span className="text-[10px] text-white/50 font-medium truncate">MINSA · Angola</span>
              </div>
            )}
          </div>
        </div>

        {/* Navegação */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {isSidebarOpen && (
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-2">Menu Principal</p>
          )}
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id as Page);
                if (window.innerWidth < 1024) setIsMobileMenuOpen(false);
              }}
              className={`nav-item ${
                isSidebarOpen ? '' : 'justify-center px-0'
              } ${
                activePage === item.id ? 'nav-item-active' : 'nav-item-inactive'
              }`}
              title={!isSidebarOpen ? item.label : ''}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {isSidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Rodapé sidebar */}
        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          <button 
            onClick={handleLogout}
            className={`nav-item text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 border-l-[3px] border-transparent ${
              isSidebarOpen ? '' : 'justify-center px-0'
            }`}
            title={!isSidebarOpen ? 'Terminar sessão' : ''}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {isSidebarOpen && <span className="truncate">Terminar Sessão</span>}
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`nav-item nav-item-inactive ${
              isSidebarOpen ? '' : 'justify-center px-0'
            }`}
            title={!isSidebarOpen ? 'Expandir menu' : 'Recolher menu'}
          >
            {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            {isSidebarOpen && <span className="font-normal text-white/60">Recolher</span>}
          </button>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main 
        className={`flex-1 transition-all duration-300 ${
          isSidebarOpen ? 'lg:ml-64' : 'lg:ml-[68px]'
        } ml-0 min-h-screen flex flex-col`}
      >
        <header className="app-header">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-md"
            >
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb hidden sm:flex">
                <span>Vacina Já</span>
                <ChevronRight size={14} />
                <span className="breadcrumb-active">{menuItems.find(m => m.id === activePage)?.label}</span>
              </div>
              <h1 className="text-lg font-bold text-slate-800 sm:hidden">
                {menuItems.find(m => m.id === activePage)?.label}
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3 lg:gap-5">
            {/* Notificações */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
                title="Notificações"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-semibold text-slate-800 text-sm">Notificações</h3>
                    <span className="text-xs text-slate-500">{unreadCount} não lidas</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-400">
                        <Bell size={28} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm">Sem notificações</p>
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notif) => (
                        <div 
                          key={notif.id} 
                          className={`px-4 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${!notif.read ? 'bg-brand-primary/5' : ''}`}
                          onClick={() => markNotificationRead(notif.id)}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${!notif.read ? 'bg-brand-primary' : 'bg-slate-300'}`} />
                            <div>
                              <p className="font-medium text-slate-800 text-sm">{notif.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{notif.message}</p>
                              <p className="text-[10px] text-slate-400 mt-1">
                                {new Date(notif.created_at).toLocaleString('pt-AO')}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-t border-slate-100 bg-slate-50">
                    <button 
                      onClick={() => { setActivePage('profile'); setShowNotifications(false); }}
                      className="w-full text-center text-xs text-brand-primary font-semibold hover:text-brand-primary-dark py-1"
                    >
                      Ver todas as notificações
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
            
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-800">{user.nome_completo}</span>
              <span className="text-[10px] font-semibold text-brand-primary uppercase tracking-wide">{user.role}</span>
            </div>
            <button 
              onClick={() => handleNavigate('profile')}
              className="w-9 h-9 lg:w-10 lg:h-10 bg-brand-primary/10 text-brand-primary rounded-md flex items-center justify-center font-semibold text-sm overflow-hidden hover:bg-brand-primary/20 transition-colors"
            >
              {user.profile_picture ? (
                <img src={user.profile_picture} alt={user.nome_completo} className="w-full h-full object-cover" />
              ) : (
                user.nome_completo.charAt(0)
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 w-full px-4 py-4 lg:px-5 lg:py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="border-t border-slate-200 bg-white px-6 py-3 flex items-center justify-between text-xs text-slate-400">
          <span>Ministério da Saúde · República de Angola</span>
          <img src="/minsa.png" alt="MINSA" className="h-6 w-auto object-contain opacity-60" />
        </footer>
      </main>
    </div>
  );
}

function SmilingStar({ size, className }: { size: number, className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor" />
      <circle cx="9" cy="11" r="1" fill="white" stroke="none" />
      <circle cx="15" cy="11" r="1" fill="white" stroke="none" />
      <path d="M9 15c.5 1 1.5 1.5 3 1.5s2.5-.5 3-1.5" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}

function FeatureCard({ icon: Icon, title, desc }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-blue-50 text-[--color-brand-primary] rounded-2xl flex items-center justify-center mb-4">
        <Icon size={24} />
      </div>
      <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}

// Forgot Password Form Component
function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    try {
      const res = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ type: 'success', text: `Email enviado! Use a senha temporária: ${data.tempPass || 'enviada por email'}` });
      } else {
        setMessage({ type: 'error', text: data.error || 'Erro ao processar pedido' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro de conexão' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4 text-left" onSubmit={handleSubmit}>
      {message && (
        <div className={`p-3 rounded-md flex items-center gap-2 font-medium text-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      <div>
        <label className="form-label">Email de Recuperação</label>
        <div className="input-group">
          <span className="input-icon"><Mail size={18} /></span>
          <input 
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="seu@email.com"
          />
        </div>
      </div>

      <p className="text-xs text-slate-500">Será enviado um email com instruções para redefinir a sua palavra-passe.</p>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? 'A processar...' : 'Enviar Email'}
      </button>

      <button type="button" onClick={onBack} className="w-full py-2 text-slate-500 hover:text-slate-700 font-medium text-sm">
        ← Voltar ao login
      </button>
    </form>
  );
}

// First Access Form Component
function FirstAccessForm({ onBack, onSuccess }: { onBack: () => void; onSuccess: (username: string) => void }) {
  const [formData, setFormData] = useState({ username: '', tempPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'As palavras-passe não coincidem' });
      return;
    }
    setLoading(true);
    setMessage(null);
    
    try {
      const res = await apiFetch('/api/auth/first-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Conta ativada com sucesso!' });
        setTimeout(() => onSuccess(formData.username), 1500);
      } else {
        setMessage({ type: 'error', text: data.error || 'Erro ao ativar conta' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro de conexão' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4 text-left" onSubmit={handleSubmit}>
      {message && (
        <div className={`p-3 rounded-md flex items-center gap-2 font-medium text-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      <div className="space-y-2">
        <label className="form-label">Utilizador</label>
        <div className="input-group">
          <span className="input-icon"><User size={18} /></span>
          <input 
            name="username"
            required
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            className="input-field"
            placeholder="Nome de utilizador"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Senha Temporária</label>
        <div className="input-group">
          <span className="input-icon"><Lock size={18} /></span>
          <input 
            name="tempPassword"
            type="password"
            required
            value={formData.tempPassword}
            onChange={(e) => setFormData({ ...formData, tempPassword: e.target.value })}
            className="input-field"
            placeholder="Senha recebida do admin"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Nova Senha</label>
        <div className="input-group">
          <span className="input-icon"><Lock size={18} /></span>
          <input 
            name="newPassword"
            type="password"
            required
            value={formData.newPassword}
            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Confirmar Senha</label>
        <div className="input-group">
          <span className="input-icon"><Lock size={18} /></span>
          <input 
            name="confirmPassword"
            type="password"
            required
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? 'A ativar...' : 'Ativar Conta'}
      </button>

      <button type="button" onClick={onBack} className="w-full py-2 text-slate-500 hover:text-slate-700 font-medium text-sm">
        ← Voltar ao login
      </button>
    </form>
  );
}

// Register Form Component
function RegisterForm({ onBack }: { onBack: () => void }) {
  const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '', nome_completo: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'As palavras-passe não coincidem' });
      return;
    }
    setLoading(true);
    setMessage(null);
    
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Conta criada com sucesso! Pode agora fazer login.' });
        setTimeout(onBack, 2000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Erro ao criar conta' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro de conexão' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4 text-left" onSubmit={handleSubmit}>
      {message && (
        <div className={`p-3 rounded-md flex items-center gap-2 font-medium text-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      <div className="space-y-2">
        <label className="form-label">Nome Completo</label>
        <div className="input-group">
          <span className="input-icon"><User size={18} /></span>
          <input 
            name="nome_completo"
            required
            value={formData.nome_completo}
            onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })}
            className="input-field"
            placeholder="João Manuel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Email</label>
        <div className="input-group">
          <span className="input-icon"><Mail size={18} /></span>
          <input 
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="input-field"
            placeholder="seu@email.com"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Nome de Utilizador</label>
        <div className="input-group">
          <span className="input-icon"><User size={18} /></span>
          <input 
            name="username"
            required
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            className="input-field"
            placeholder="joao.manuel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Palavra-passe</label>
        <div className="input-group">
          <span className="input-icon"><Lock size={18} /></span>
          <input 
            name="password"
            type="password"
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="form-label">Confirmar Palavra-passe</label>
        <div className="input-group">
          <span className="input-icon"><Lock size={18} /></span>
          <input 
            name="confirmPassword"
            type="password"
            required
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            className="input-field"
            placeholder="••••••••"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? 'A criar...' : 'Criar Conta'}
      </button>

      <button type="button" onClick={onBack} className="w-full py-2 text-slate-500 hover:text-slate-700 font-medium text-sm">
        ← Voltar ao login
      </button>
    </form>
  );
}

