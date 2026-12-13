import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Camera, 
  Lock, 
  Save, 
  CheckCircle2,
  AlertCircle,
  Bell,
  Download,
  FileText,
  Trash2,
  Package,
  Calendar,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import apiFetch from '../utils/api';

interface Notification {
  id: number;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export default function Profile({ onNavigate }: { onNavigate?: (page: any) => void }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'reports'>('profile');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [formData, setFormData] = useState({
    nome_completo: '',
    email: '',
    password: '',
    confirmPassword: '',
    profile_picture: ''
  });

  useEffect(() => {
    let mounted = true;
    const savedUser = localStorage.getItem('vacina_ja_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (mounted) fetchProfile(parsed.id);
      if (mounted) fetchNotifications(parsed.id);
    }
    return () => { mounted = false; };
  }, []);

  const fetchNotifications = async (userId: number) => {
    try {
      const res = await apiFetch(`/api/notifications/${userId}`);
      const data = await res.json();
      setNotifications(data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      await apiFetch(`/api/notifications/read/${id}`, { method: 'PUT' });
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await apiFetch(`/api/notifications/${id}`, { method: 'DELETE' });
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const generateReport = async (type: 'vaccinations' | 'patients' | 'stock' | 'daily' | 'monthly' | 'waste' | 'coverage') => {
    // First, fetch the data from the API
    let apiEndpoint = '';
    let title = '';
    let filename = '';
    
    if (type === 'vaccinations' || type === 'daily') {
      apiEndpoint = '/api/reports/daily';
      title = 'Relat├│rio de Vacina├º├Áes do Dia';
      filename = `relatorio_vacinacoes_diario_${new Date().toISOString().split('T')[0]}.pdf`;
    } else if (type === 'patients') {
      apiEndpoint = '/api/pacientes';
      title = 'Relat├│rio de Pacientes';
      filename = `relatorio_pacientes_${new Date().toISOString().split('T')[0]}.pdf`;
    } else if (type === 'stock') {
      apiEndpoint = '/api/vacinas';
      title = 'Relat├│rio de Stock de Vacinas';
      filename = `relatorio_stock_${new Date().toISOString().split('T')[0]}.pdf`;
    } else if (type === 'monthly') {
      apiEndpoint = '/api/reports/monthly';
      title = 'Relat├│rio Mensal de Vacina├º├Áes';
      const now = new Date();
      filename = `relatorio_vacinacoes_mensal_${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}.pdf`;
    } else if (type === 'waste') {
      apiEndpoint = '/api/reports/waste';
      title = 'Relat├│rio de Vacinas Perdidas/Descarte';
      filename = `relatorio_desperdicio_${new Date().toISOString().split('T')[0]}.pdf`;
    } else if (type === 'coverage') {
      apiEndpoint = '/api/reports/coverage';
      title = 'Relat├│rio de Cobertura Vacinal';
      filename = `relatorio_cobertura_${new Date().toISOString().split('T')[0]}.pdf`;
    }

    try {
      const res = await apiFetch(apiEndpoint);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      
      // Create PDF
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let yPos = 20;

      // Header with blue background
      doc.setFillColor(30, 58, 138); // blue-900
      doc.rect(0, 0, pageWidth, 50, 'F');

      // Load and add MINSA logo (left side)
      try {
        const minsaLogo = '/minsa.png';
        doc.addImage(minsaLogo, 'PNG', margin, 12, 26, 26);
      } catch (e) {
        // Fallback if logo not found
        doc.setFillColor(59, 130, 246);
        doc.roundedRect(margin, 12, 26, 26, 3, 3, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('MINSA', margin + 13, 27, { align: 'center' });
      }

      // Ministry of Health text (left side)
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('MINIST├ëRIO DA SA├ÜDE', margin + 32, 20);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Rep├║blica de Angola', margin + 32, 27);
      doc.setFontSize(8);
      doc.text('Instituto Nacional de Sa├║de P├║blica', margin + 32, 34);

      // System Logo (Vacina J├í - right side)
      try {
        const logo = '/logo.jpeg';
        doc.addImage(logo, 'JPEG', pageWidth - margin - 30, 12, 30, 26);
      } catch (e) {
        // Fallback if logo not found
        doc.setFillColor(59, 130, 246);
        doc.roundedRect(pageWidth - margin - 30, 12, 30, 26, 3, 3, 'F');
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('VJ', pageWidth - margin - 15, 28, { align: 'center' });
      }

      // System title (right side)
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('VACINA J├ü', pageWidth - margin - 15, 42, { align: 'center' });
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text('Sistema de Vacina├º├úo', pageWidth - margin - 15, 47, { align: 'center' });

      // Reset text color for content
      doc.setTextColor(0, 0, 0);
      yPos = 60;

      // Report title and date
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text(title, margin, yPos);
      yPos += 8;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text(`Gerado em: ${new Date().toLocaleString('pt-AO')}`, margin, yPos);
      yPos += 15;

      // Draw line separator
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 15;

      // Data table
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);

      if ((type === 'vaccinations' || type === 'daily' || type === 'monthly') && data.length > 0) {
        // Table header
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(241, 245, 249); // slate-100
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 10, 'F');
        
        doc.text('Paciente', margin + 2, yPos + 2);
        doc.text('Vacina', margin + 55, yPos + 2);
        doc.text('Data', margin + 105, yPos + 2);
        doc.text('Hora', margin + 140, yPos + 2);
        doc.text('Enfermeiro', margin + 165, yPos + 2);
        yPos += 12;

        // Table rows
        doc.setFont('helvetica', 'normal');
        data.slice(0, 30).forEach((item: any, index: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos - 4, pageWidth - 2 * margin, 8, 'F');
          }
          
          doc.text(String(item.paciente_nome || item.patient_nome || '-').substring(0, 22), margin + 2, yPos);
          doc.text(String(item.vacina_nome || item.vaccine_nome || item.nome || '-').substring(0, 20), margin + 55, yPos);
          doc.text(item.data_administracao ? new Date(item.data_administracao).toLocaleDateString('pt-AO') : '-', margin + 105, yPos);
          doc.text(String(item.hora_administracao || '-').substring(0, 8), margin + 140, yPos);
          doc.text(String(item.enfermeiro_nome || item.nome_completo || '-').substring(0, 15), margin + 165, yPos);
          yPos += 8;
        });
      } else if (type === 'coverage' && data.length > 0) {
        // Table header
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 10, 'F');
        
        doc.text('Nome', margin + 2, yPos + 2);
        doc.text('Data Nasc.', margin + 70, yPos + 2);
        doc.text('Telefone', margin + 110, yPos + 2);
        doc.text('Sexo', margin + 160, yPos + 2);
        yPos += 12;

        // Table rows
        doc.setFont('helvetica', 'normal');
        data.slice(0, 30).forEach((item: any, index: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos - 4, pageWidth - 2 * margin, 8, 'F');
          }
          
          doc.text(String(item.nome_completo || '-').substring(0, 30), margin + 2, yPos);
          doc.text(item.data_nascimento ? new Date(item.data_nascimento).toLocaleDateString('pt-AO') : '-', margin + 70, yPos);
          doc.text(String(item.telefone || '-').substring(0, 15), margin + 110, yPos);
          doc.text(String(item.sexo || '-').substring(0, 5), margin + 160, yPos);
          yPos += 8;
        });
      } else if (type === 'stock' && data.length > 0) {
        // Table header
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 10, 'F');
        
        doc.text('Vacina', margin + 2, yPos + 2);
        doc.text('Fabricante', margin + 60, yPos + 2);
        doc.text('Doses', margin + 110, yPos + 2);
        doc.text('Expira', margin + 145, yPos + 2);
        yPos += 12;

        // Table rows
        doc.setFont('helvetica', 'normal');
        data.slice(0, 30).forEach((item: any, index: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos - 4, pageWidth - 2 * margin, 8, 'F');
          }
          
          doc.text(String(item.nome || '-').substring(0, 25), margin + 2, yPos);
          doc.text(String(item.fabricante || '-').substring(0, 20), margin + 60, yPos);
          doc.text(String(item.quantidade_total || item.doses_disponiveis || '-'), margin + 110, yPos);
          doc.text(item.data_expiracao ? new Date(item.data_expiracao).toLocaleDateString('pt-AO') : '-', margin + 145, yPos);
          yPos += 8;
        });
      } else if (type === 'waste' && data.length > 0) {
        // Table header
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 10, 'F');
        
        doc.text('Vacina', margin + 2, yPos + 2);
        doc.text('Lote', margin + 55, yPos + 2);
        doc.text('Perdida', margin + 100, yPos + 2);
        doc.text('Motivo', margin + 135, yPos + 2);
        yPos += 12;

        // Table rows
        doc.setFont('helvetica', 'normal');
        data.slice(0, 30).forEach((item: any, index: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos - 4, pageWidth - 2 * margin, 8, 'F');
          }
          
          doc.text(String(item.vacina_nome || item.nome || '-').substring(0, 22), margin + 2, yPos);
          doc.text(String(item.lote || '-').substring(0, 18), margin + 55, yPos);
          doc.text(String(item.quantidade_perdida || '0'), margin + 100, yPos);
          doc.text(String(item.motivo_perda || '-').substring(0, 20), margin + 135, yPos);
          yPos += 8;
        });
      } else if (type === 'coverage' && data.length > 0) {
        // Table header
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 10, 'F');
        
        doc.text('Grupo Alvo', margin + 2, yPos + 2);
        doc.text('Vacinados', margin + 70, yPos + 2);
        doc.text('Total Pacientes', margin + 120, yPos + 2);
        doc.text('Cobertura %', margin + 165, yPos + 2);
        yPos += 12;

        // Table rows
        doc.setFont('helvetica', 'normal');
        data.slice(0, 30).forEach((item: any, index: number) => {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, yPos - 4, pageWidth - 2 * margin, 8, 'F');
          }
          
          const cobertura = item.total_pacientes > 0 ? 
            ((item.total_vacinados / item.total_pacientes) * 100).toFixed(1) + '%' : '0%';
          doc.text(String(item.grupo_alvo || '-').substring(0, 25), margin + 2, yPos);
          doc.text(String(item.total_vacinados || '0'), margin + 70, yPos);
          doc.text(String(item.total_pacientes || '0'), margin + 120, yPos);
          doc.text(cobertura, margin + 165, yPos);
          yPos += 8;
        });
      } else {
        doc.setFont('helvetica', 'italic');
        doc.text('N├úo foram encontrados dados para este relat├│rio.', margin, yPos);
      }

      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `P├ígina ${i} de ${pageCount} | Vacina J├í - Sistema de Vacina├º├úo`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Save the PDF
      doc.save(filename);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Erro ao gerar relat├│rio. Por favor, tente novamente.');
    }
  };

  const fetchProfile = async (id: number) => {
    try {
      const res = await apiFetch(`/api/users/profile/${id}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'error', text: (data as any)?.error || 'Erro ao carregar o perfil.' });
        return;
      }
      setUser(data);
      setFormData({
        ...formData,
        nome_completo: data.nome_completo,
        email: data.email || '',
        profile_picture: data.profile_picture || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({ type: 'error', text: 'Erro de comunica├º├úo ao carregar o perfil.' });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profile_picture: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'As palavras-passe n├úo coincidem' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const res = await apiFetch(`/api/users/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome_completo: formData.nome_completo,
          email: formData.email,
          profile_picture: formData.profile_picture,
          password: formData.password || undefined
        })
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
        // Update local storage
        const updatedUser = { ...user, nome_completo: formData.nome_completo, email: formData.email, profile_picture: formData.profile_picture };
        localStorage.setItem('vacina_ja_user', JSON.stringify(updatedUser));
        window.dispatchEvent(new Event('storage')); // Notify other components
      } else {
        const err = await res.json().catch(() => ({}));
        setMessage({ type: 'error', text: (err as any)?.error || 'Erro ao atualizar perfil' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro de conex├úo' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400">Carregando perfil...</div>;

  return (
    <div className="page-content">
      <div>
        <h2 className="section-title text-lg">O Meu Perfil</h2>
        <p className="page-subtitle">Gerencie suas informa├º├Áes pessoais e seguran├ºa.</p>
      </div>

      {/* Tabs */}
      <div className="tab-bar w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={`tab-item flex items-center gap-2 ${activeTab === 'profile' ? 'tab-item-active' : ''}`}
        >
          <User size={16} />
          Perfil
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`tab-item flex items-center gap-2 ${activeTab === 'notifications' ? 'tab-item-active' : ''}`}
        >
          <Bell size={16} />
          Notifica├º├Áes
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="badge badge-danger ml-1">
              {notifications.filter(n => !n.read).length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`tab-item flex items-center gap-2 ${activeTab === 'reports' ? 'tab-item-active' : ''}`}
        >
          <FileText size={16} />
          Relat├│rios
        </button>
      </div>

      {activeTab === 'profile' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Avatar */}
        <div className="lg:col-span-1">
          <div className="card flex flex-col items-center text-center space-y-4">
            <div className="relative group">
              <div className="w-32 h-32 bg-brand-primary/10 rounded-lg overflow-hidden flex items-center justify-center border-2 border-white shadow-md">
                {formData.profile_picture ? (
                  <img src={formData.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={64} className="text-brand-primary" strokeWidth={1.5} />
                )}
              </div>
              <label className="absolute bottom-1 right-1 w-10 h-10 bg-brand-primary rounded-md flex items-center justify-center text-white cursor-pointer shadow-md hover:bg-brand-primary-dark transition-colors">
                <Camera size={18} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-lg">{user.nome_completo}</h3>
              <p className="text-sm text-slate-400 font-medium">@{user.username}</p>
              <div className="mt-3 badge badge-primary">
                {user.role}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card space-y-6">
            {message && (
              <div className={`p-4 rounded-lg flex items-center gap-3 font-medium text-sm ${
                message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="form-label">Nome Completo</label>
                <div className="input-group">
                  <span className="input-icon"><User size={18} /></span>
                  <input 
                    className="input-field" 
                    value={formData.nome_completo}
                    onChange={e => setFormData({ ...formData, nome_completo: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="form-label">Email</label>
                <div className="input-group">
                  <span className="input-icon"><Mail size={18} /></span>
                  <input 
                    type="email"
                    className="input-field" 
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="seu@email.com"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="section-title mb-4 flex items-center gap-2">
                <Lock size={18} className="text-brand-primary" /> Alterar Palavra-passe
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="form-label">Nova Senha</label>
                  <input 
                    type="password"
                    className="input-field" 
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    placeholder="ÔÇóÔÇóÔÇóÔÇóÔÇóÔÇóÔÇóÔÇó"
                  />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Confirmar Senha</label>
                  <input 
                    type="password"
                    className="input-field" 
                    value={formData.confirmPassword}
                    onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="ÔÇóÔÇóÔÇóÔÇóÔÇóÔÇóÔÇóÔÇó"
                  />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-400 italic">Deixe em branco se n├úo desejar alterar a senha.</p>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button 
                type="submit" 
                disabled={saving}
                className="btn-primary"
              >
                {saving ? 'Salvando...' : <><Save size={18} /> Salvar Altera├º├Áes</>}
              </button>
            </div>
          </form>
        </div>
      </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="card">
          <h3 className="section-title mb-6 flex items-center gap-2">
            <Bell size={20} className="text-brand-primary" />
            Minhas Notifica├º├Áes
          </h3>
          
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Bell size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Sem notifica├º├Áes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className={`p-4 rounded-lg border transition-all ${
                    notif.read ? 'bg-slate-50 border-slate-100' : 'bg-brand-primary/5 border-brand-primary/20'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {!notif.read && <div className="w-2 h-2 bg-brand-primary rounded-full mt-2" />}
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{notif.title}</p>
                        <p className="text-sm text-slate-500 mt-1">{notif.message}</p>
                        <p className="text-xs text-slate-400 mt-2">
                          {new Date(notif.created_at).toLocaleString('pt-AO')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notif.read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="p-2 text-brand-primary hover:bg-brand-primary/10 rounded-md transition-colors"
                          title="Marcar como lida"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="card">
          <h3 className="section-title mb-6 flex items-center gap-2">
            <FileText size={20} className="text-brand-primary" />
            Gerar Relat├│rios
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { type: 'daily' as const, title: 'Di├írio', desc: 'Relat├│rio de vaccinations do dia', icon: Calendar },
              { type: 'monthly' as const, title: 'Mensal', desc: 'Relat├│rio de vaccinations do m├¬s', icon: Calendar },
              { type: 'coverage' as const, title: 'Cobertura Vacinal', desc: 'Relat├│rio de cobertura por grupo', icon: TrendingUp },
              { type: 'waste' as const, title: 'Desperd├¡cio', desc: 'Relat├│rio de vaccines perdidas', icon: AlertTriangle },
              { type: 'patients' as const, title: 'Pacientes', desc: 'Relat├│rio de todos os pacientes', icon: User },
              { type: 'stock' as const, title: 'Stock', desc: 'Relat├│rio do stock de vaccines', icon: Package },
            ].map(({ type, title, desc, icon: Icon }) => (
              <button
                key={type}
                onClick={() => generateReport(type)}
                className="action-card"
              >
                <div className="action-icon"><Icon size={18} /></div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800 text-sm">{title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                  <div className="flex items-center gap-1 text-brand-primary font-semibold text-xs mt-2">
                    <Download size={14} /> Baixar
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
