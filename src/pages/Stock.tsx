import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Trash2,
  ChevronRight,
  Search,
  X,
  Download,
  Edit2,
  Save as SaveIcon,
  Eye,
  Settings
} from 'lucide-react';
import apiFetch, { isOffline } from '../utils/api';
import { motion, AnimatePresence } from 'motion/react';
import { localStorageService, StockItem, Vaccine as MasterVaccine } from '../utils/localStorage';

export default function Stock() {
  const [activeTab, setActiveTab] = useState<'current' | 'entry' | 'waste' | 'vaccines' | 'history'>('current');
  const [stock, setStock] = useState<StockItem[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [vaccines, setVaccines] = useState<any[]>([]);
  const [editingStock, setEditingStock] = useState<StockItem | null>(null);
  const [viewingStock, setViewingStock] = useState<StockItem | null>(null);
  const [editingMasterVaccine, setEditingMasterVaccine] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchStock();
    fetchHistory();
    fetchVaccines();
    const savedUser = localStorage.getItem('vacina_ja_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  async function fetchVaccines() {
    try {
      const res = await apiFetch('/api/vacinas');
      if (res.ok) {
        const data = await res.json();
        setVaccines(data);
      } else if (isOffline()) {
        const list = localStorageService.vaccines.getAll();
        setVaccines(list);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchHistory() {
    try {
      const res = await apiFetch('/api/stock/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error('Error fetching history:', e);
    }
  }

  async function fetchStock() {
    setLoading(true);
    try {
      // Try to get detailed stock from API
      const res = await apiFetch('/api/stock/history');
      if (res.ok) {
        const data = await res.json();
        const mappedData = data.map((item: any) => ({
          id: item.id,
          nome: item.vacina_nome || item.nome,
          quantidade: item.doses_restantes !== undefined ? item.doses_restantes : item.quantidade,
          lote: item.lote,
          validade: item.validade,
          data_entrada: item.data_entrada,
          quantidade_original: item.quantidade_original,
          estado: item.estado
        }));
        setStock(mappedData);
        setLoading(false);
        return;
      }

      if (isOffline()) {
        const allStock = localStorageService.stock.getAll();
        setStock(allStock);
      } else {
        const err = await res.json().catch(() => ({}));
        alert((err as any).error || 'Erro ao carregar o stock do servidor.');
        setStock([]);
      }
    } catch (error) {
      console.error('Error fetching stock:', error);
      if (isOffline()) setStock(localStorageService.stock.getAll());
      else setStock([]);
    } finally {
      setLoading(false);
    }
  }



  const handleSeed2026 = async () => {
    if (!confirm('Deseja carregar o stock inicial para todas as vacinas? Isto adicionará 5 frascos de cada vacina.')) return;
    
    setLoading(true);
    try {
      const res = await apiFetch('/api/stock/seed-2026', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id })
      });
      
      if (res.ok) {
        const data = await res.json();
        alert(data.message);
        fetchStock();
      } else if (isOffline()) {
        const listToSeed = vaccines.length > 0 ? vaccines.map(v => v.nome) : [
          'BCG', 'Pólio Oral (VPO)', 'Hepatite B', 'Pentavalente',
          'Pneumo 13', 'Rotavirus', 'Malaria (RTS,S/AS01)', 'Sarampo Rubéola',
          'Febre Amarela', 'Vitamina A', 'Albendazol', 'Tetano-difteria (Td)', 'Pólio Injetavel (VPI)'
        ];

        listToSeed.forEach(v => {
          localStorageService.stock.add({
            nome: v,
            quantidade: 50,
            lote: `${v.substring(0,3)}-26`,
            validade: `${new Date().getFullYear() + 1}-12-31`
          } as any);
        });

        alert('Stock inicial carregado não modo offline.');
        fetchStock();
      } else {
        const err = await res.json().catch(() => ({}));
        alert((err as any).error || 'Erro ao carregar o stock inicial.');
      }
    } catch (error) {
      console.error('Error seeding stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingStock) return;
    
    const formData = new FormData(e.currentTarget);
    const updatedData = {
      lote: formData.get('lote') as string,
      validade: formData.get('validade') as string,
      quantidade: parseInt(formData.get('quantidade') as string, 10) || 0,
    };

    try {
      const res = await apiFetch(`/api/stock/${editingStock.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lote: updatedData.lote,
          validade: updatedData.validade,
          doses_restantes: updatedData.quantidade,
          estado: updatedData.quantidade > 0 ? 'disponivel' : 'consumido'
        })
      });

      if (res.ok) {
        alert('Stock atualizado com sucesso!');
      } else if (isOffline()) {
        localStorageService.stock.update(editingStock.id, updatedData as any);
        alert('Stock atualizado localémente (modo offline).');
      } else {
        const err = await res.json().catch(() => ({}));
        alert((err as any).error || 'Erro ao atualizar o stock.');
        return;
      }

      setEditingStock(null);
      fetchStock();
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Erro de comunicação ao atualizar o stock.');
    }
  };

  const handleUpdateMasterVaccine = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMasterVaccine) return;

    const formData = new FormData(e.currentTarget);
    const updated = {
      doses_por_frasco: parseInt(formData.get('doses') as string),
      prazo_uso_horas: parseInt(formData.get('prazo') as string),
      grupo_alvo: formData.get('grupo') as string
    };

    try {
      const res = await apiFetch(`/api/vacinas/${editingMasterVaccine.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      
      if (res.ok) {
        alert('Vacina atualizada com sucesso!');
        setEditingMasterVaccine(null);
        fetchVaccines();
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao atualizar vacina');
    }
  };

  const handleDeleteStock = async (id: number) => {
    if (!confirm('Tem certeza que deseja eliminar este registo de stock?')) return;
    try {
      const res = await apiFetch(`/api/stock/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchStock();
        return;
      }
      if (isOffline()) {
        if (localStorageService.stock.delete(id)) fetchStock();
        else alert('Erro ao eliminar stock local.');
        return;
      }
      const err = await res.json().catch(() => ({}));
      alert((err as any).error || 'Erro ao eliminar o stock.');
    } catch (error) {
      console.error('Error deleting stock:', error);
      alert('Erro de comunicação ao eliminar o stock.');
    }
  };

  const handleAddStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const vacinaNome = formData.get('vacina_nome') as string;
    const selectedVacina = vaccines.find(v => v.nome === vacinaNome);
    
    if (!selectedVacina) {
      alert('Selecione uma vacina válida.');
      return;
    }
    
    const stockData = {
      vacina_id: selectedVacina.id,
      nome: vacinaNome,
      quantidade: parseInt(formData.get('quantidade') as string, 10) || 0,
      validade: formData.get('validade') as string,
      lote: formData.get('lote') as string,
      userId: user?.id
    };

    try {
      const res = await apiFetch('/api/stock/entrada', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockData)
      });

      if (!res.ok && !isOffline()) {
        const err = await res.json().catch(() => ({}));
        alert((err as any).error || 'Erro ao registar a entrada de stock.');
        return;
      }

      if (isOffline()) {
        localStorageService.stock.add({
          nome: stockData.nome,
          quantidade: stockData.quantidade * (selectedVacina?.doses_por_frasco || 10),
          validade: stockData.validade,
          lote: stockData.lote
        } as any);
      }

      alert('Stock registado com sucesso!');
      setActiveTab('current');
      fetchStock();
    } catch (error) {
      console.error('Error adding stock:', error);
      if (isOffline()) {
        localStorageService.stock.add({
          nome: stockData.nome,
          quantidade: stockData.quantidade * 10,
          validade: stockData.validade,
          lote: stockData.lote
        } as any);
        setActiveTab('current');
        fetchStock();
      } else {
        alert('Erro de comunicação ao registar a entrada de stock.');
      }
    }
  };

  const handleExitStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const vacinaNome = formData.get('vacina_nome') as string;
    const quantidade = parseInt(formData.get('quantidade') as string, 10) || 0;
    const motivo = formData.get('motivo') as string;

    const item = stock.find(s => s.nome === vacinaNome);
    if (!item) {
      alert('Vacina não encontrada não stock atual.');
      return;
    }

    try {
      const res = await apiFetch('/api/stock/waste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frasco_id: item.id,
          quantidade_perdida: quantidade,
          motivo: motivo,
          userId: user?.id
        })
      });

      if (res.ok) {
        alert(`Registada saída de ${quantidade} doses de ${vacinaNome} por: ${motivo}`);
      } else if (isOffline()) {
        localStorageService.stock.decreaseQuantity(item.id, quantidade);
        alert('Saída registada localémente (modo offline).');
      } else {
        const err = await res.json().catch(() => ({}));
        alert((err as any).error || 'Erro ao registar a saída de stock.');
        return;
      }

      setActiveTab('current');
      fetchStock();
    } catch (error) {
      console.error('Error exiting stock:', error);
      if (isOffline()) {
        localStorageService.stock.decreaseQuantity(item.id, quantidade);
        setActiveTab('current');
        fetchStock();
      } else {
        alert('Erro de comunicação ao registar a saída de stock.');
      }
    }
  };

  const handleBackup = async () => {
    if (!isOffline()) {
      try {
        const res = await apiFetch('/api/system/backup');
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert((err as any).error || 'Erro ao gerar backup não servidor.');
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vacina_ja_backup_${new Date().toISOString().split('T')[0]}.db`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      } catch (error) {
        console.error('Backup error:', error);
        alert('Erro de comunicação ao gerar o backup.');
        return;
      }
    }

    const data = {
      patients: localStorageService.patients.getAll(),
      stock: localStorageService.stock.getAll(),
      vaccinations: localStorageService.vaccinations.getAll(),
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vacina_ja_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const vaccineNames = [
    'BCG', 'Pólio Oral (Sabin)', 'Pólio Injetável (IPV)', 'Hepatite B',
    'Pentavalente', 'Pneumo 13', 'Rotavírus', 'Sarampo Rubéola',
    'Febre Amarela', 'Vitamina A', 'Tétano-difteria (ATT)'
  ];

  return (
    <div className="page-content">
      <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
        <div className="tab-bar w-full xl:w-auto overflow-x-auto">
          <TabButton active={activeTab === 'current'} onClick={() => setActiveTab('current')} icon={Package} label="Stock" />
          <TabButton active={activeTab === 'entry'} onClick={() => setActiveTab('entry')} icon={Plus} label="Entrada" />
          <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={History} label="Histórico" />
          <TabButton active={activeTab === 'waste'} onClick={() => setActiveTab('waste')} icon={Trash2} label="Saídas" />
          {user?.role === 'admin' && (
            <TabButton active={activeTab === 'vaccines'} onClick={() => setActiveTab('vaccines')} icon={Settings} label="Configurar Vacinas" />
          )}
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button onClick={handleBackup} className="btn-secondary flex-1 sm:flex-none"><Download size={20} /> Backup</button>
          <button onClick={() => setActiveTab('entry')} className="btn-primary flex-1 sm:flex-none"><Plus size={24} /> Entrada</button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'current' && (
          <motion.div key="current" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card p-0 overflow-x-auto">
            <table className="table-corporate min-w-[1000px]">
              <thead>
                <tr>
                  <th>Vacina</th>
                  <th>Quantidade</th>
                  <th>Lote</th>
                  <th>Validade</th>
                  <th>Estado</th>
                  <th className="text-right">Acções Disponíveis</th>
                </tr>
              </thead>
              <tbody>
                {stock.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold text-slate-900">{item.nome}</td>
                    <td className="font-medium">{item.quantidade || 0}</td>
                    <td>{item.lote || 'N/A'}</td>
                    <td>{item.validade ? new Date(item.validade).toLocaleDateString('pt-AO') : 'N/A'}</td>
                    <td>
                      {(item.quantidade || 0) > 5 ? (
                        <span className="badge badge-success flex items-center gap-1 w-fit"><CheckCircle2 size={14} /> Suficiente</span>
                      ) : (item.quantidade || 0) > 0 ? (
                        <span className="badge badge-warning flex items-center gap-1 w-fit"><AlertCircle size={14} /> Baixo</span>
                      ) : (
                        <span className="badge badge-danger flex items-center gap-1 w-fit"><X size={14} /> Sem Stock</span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setViewingStock(item)} 
                          className="btn-secondary py-1.5 px-3 text-xs"
                        >
                          <Eye size={14} /> Ver
                        </button>
                        <button 
                          onClick={() => setEditingStock(item)} 
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          <Edit2 size={14} /> Editar
                        </button>
                        <button 
                          onClick={() => handleDeleteStock(item.id)} 
                          className="btn-danger py-1.5 px-3 text-xs"
                        >
                          <Trash2 size={14} /> Apagar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card p-0 overflow-x-auto">
            <table className="table-corporate min-w-[800px]">
              <thead>
                <tr>
                  <th>Data Entrada</th>
                  <th>Vacina</th>
                  <th>Lote</th>
                  <th>Validade</th>
                  <th>Quantidade</th>
                </tr>
              </thead>
              <tbody>
                {(history.length > 0 ? history : stock).map((h) => (
                  <tr key={h.id}>
                    <td>{h.data_entrada ? new Date(h.data_entrada).toLocaleDateString('pt-AO') : (h.created_at ? new Date(h.created_at).toLocaleDateString('pt-AO') : 'N/A')}</td>
                    <td className="font-semibold text-slate-900">{h.nome || h.vacina_nome}</td>
                    <td>{h.lote}</td>
                    <td>{h.validade ? new Date(h.validade).toLocaleDateString('pt-AO') : (h.data_validade ? new Date(h.data_validade).toLocaleDateString('pt-AO') : 'N/A')}</td>
                    <td>{h.quantidade || h.quantidade_original}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'vaccines' && (
          <motion.div key="master-vaccines" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card p-0 overflow-x-auto">
            <table className="table-corporate min-w-[800px]">
              <thead>
                <tr>
                  <th>Vacina</th>
                  <th>Doses/Frasco</th>
                  <th>Validade Aberto (h)</th>
                  <th>Grupo</th>
                  <th className="text-right">Acções</th>
                </tr>
              </thead>
              <tbody>
                {vaccines.length > 0 ? vaccines.map((v, index) => (
                  <tr key={v.id || index}>
                    <td className="font-semibold text-slate-900">{v.nome}</td>
                    <td className="font-medium">{v.doses_por_frasco} doses</td>
                    <td>{v.prazo_uso_horas} horas</td>
                    <td><span className="badge badge-primary">{v.grupo_alvo}</span></td>
                    <td className="text-right">
                      <button 
                        onClick={() => setEditingMasterVaccine(v)} 
                        className="btn-primary py-1.5 px-3 text-xs ml-auto"
                      >
                        <Settings size={14} /> Configurar
                      </button>
                    </td>
                  </tr>
                )) : vaccineNames.map((name, index) => (
                  <tr key={name}>
                    <td className="font-semibold text-slate-900">{name}</td>
                    <td className="font-medium">10 doses</td>
                    <td>6 horas</td>
                    <td><span className="badge badge-primary">Criança</span></td>
                    <td className="text-right">
                      <button 
                        onClick={() => setEditingMasterVaccine({ id: index + 1, nome: name, doses_por_frasco: 10, prazo_uso_horas: 6, grupo_alvo: 'crianca' })} 
                        className="btn-primary py-1.5 px-3 text-xs ml-auto"
                      >
                        <Settings size={14} /> Configurar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'entry' && (
          <motion.div key="entry" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card max-w-2xl">
            <h2 className="section-title mb-6">Registar Entrada</h2>
            <button onClick={handleSeed2026} className="btn-primary mb-6 w-full"><Plus size={20} /> Carregar Stock Inicial</button>
            <form className="space-y-6" onSubmit={handleAddStock}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="form-label">Vacina *</label>
                  <select name="vacina_nome" required className="input-field">
                    {(vaccines.length > 0 ? vaccines : vaccineNames.map(n => ({ nome: n }))).map((v: any) => (
                      <option key={v.id || v.nome} value={v.nome}>{v.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="form-label">Lote *</label>
                  <input name="lote" required className="input-field" placeholder="Ex: ABC123XYZ" />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Data de Validade *</label>
                  <input name="validade" type="date" required className="input-field" />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Quantidade de Frascos *</label>
                  <input name="quantidade" type="number" min="1" required className="input-field" placeholder="0" />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                <button type="button" onClick={() => setActiveTab('current')} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Confirmar Entrada</button>
              </div>
            </form>
          </motion.div>
        )}

        {activeTab === 'waste' && (
          <motion.div key="waste" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card max-w-2xl">
            <h2 className="section-title mb-6">Registar Saída</h2>
            <form className="space-y-6" onSubmit={handleExitStock}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="form-label">Vacina *</label>
                  <select name="vacina_nome" required className="input-field">{stock.map(v => <option key={v.id} value={v.nome}>{v.nome} ({v.quantidade} doses)</option>)}</select>
                </div>
                <div className="space-y-2">
                  <label className="form-label">Quantidade de Doses *</label>
                  <input name="quantidade" type="number" min="1" required className="input-field" placeholder="0" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="form-label">Motivo *</label>
                  <select name="motivo" required className="input-field">
                    <option value="perda_tecnica">Perda Técnica</option>
                    <option value="prazo_vencido">Prazo de Uso Vencido (6h/168h)</option>
                    <option value="validade_expirada">Data de Validade Expirada</option>
                    <option value="quebra">Quebra de Frasco</option>
                    <option value="saida_normal">Saída para Posto Externo</option>
                    <option value="outro">Outro Motivo</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                <button type="button" onClick={() => setActiveTab('current')} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Confirmar Saída</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingStock && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="card w-full max-w-md relative">
              <button onClick={() => setViewingStock(null)} className="absolute right-4 top-4 w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-slate-900 rounded-md transition-all"><X size={24} /></button>
              <div className="flex items-center gap-4 mb-6">
                <div className="action-icon w-16 h-16"><Package size={32} /></div>
                <div><h3 className="section-title">{viewingStock.nome}</h3><p className="page-subtitle">Resumo Detalhado do Lote</p></div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between p-4 bg-slate-50 rounded-lg border border-slate-100"><span className="form-label mb-0">Lote</span><span className="font-semibold text-slate-900">{viewingStock.lote}</span></div>
                <div className="flex justify-between p-4 bg-slate-50 rounded-lg border border-slate-100"><span className="form-label mb-0">Validade</span><span className="font-semibold text-slate-900">{viewingStock.validade ? new Date(viewingStock.validade).toLocaleDateString('pt-AO') : 'N/A'}</span></div>
                <div className="flex justify-between p-4 bg-brand-primary/5 rounded-lg border border-brand-primary/20"><span className="form-label mb-0 text-brand-primary">Doses Restantes</span><span className="font-bold text-brand-primary-dark text-2xl">{viewingStock.quantidade}</span></div>
                <div className="flex justify-between p-4 bg-slate-50 rounded-lg border border-slate-100 items-center"><span className="form-label mb-0">Estado</span><span className={`badge ${viewingStock.quantidade > 0 ? 'badge-success' : 'badge-danger'}`}>{viewingStock.quantidade > 0 ? 'Disponível' : 'Esgotado'}</span></div>
              </div>
              <button onClick={() => { setEditingStock(viewingStock); setViewingStock(null); }} className="btn-primary w-full mt-6"><Edit2 size={20} /> Editar Este Stock</button>
            </motion.div>
          </div>
        )}

        {editingMasterVaccine && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="card w-full max-w-lg relative">
              <button onClick={() => setEditingMasterVaccine(null)} className="absolute right-4 top-4 w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-slate-900 rounded-md transition-all"><X size={24} /></button>
              <h3 className="section-title mb-6">Configurar: <span className="text-brand-primary">{editingMasterVaccine.nome}</span></h3>
              <form onSubmit={handleUpdateMasterVaccine} className="space-y-4">
                <div className="space-y-2">
                  <label className="form-label">Doses por Frasco</label>
                  <input name="doses" type="number" defaultValue={editingMasterVaccine.doses_por_frasco || editingMasterVaccine.doses} className="input-field" required />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Validade após aberto (horas)</label>
                  <input name="prazo" type="number" defaultValue={editingMasterVaccine.prazo_uso_horas || editingMasterVaccine.prazo} className="input-field" required />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Grupo Alvo</label>
                  <select name="grupo" defaultValue={editingMasterVaccine.grupo_alvo || editingMasterVaccine.grupo} className="input-field">
                    <option value="crianca">Criança</option>
                    <option value="mif">Mulher Idade Fértil (MIF)</option>
                    <option value="geral">Geral</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full mt-4"><SaveIcon size={20} /> Guardar Configuração</button>
              </form>
            </motion.div>
          </div>
        )}

        {editingStock && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="card w-full max-w-lg relative">
              <button onClick={() => setEditingStock(null)} className="absolute right-4 top-4 w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-slate-900 rounded-md transition-all"><X size={24} /></button>
              <h3 className="section-title mb-6">Editar Stock: <span className="text-brand-primary">{editingStock.nome}</span></h3>
              <form onSubmit={handleUpdateStock} className="space-y-4">
                <div className="space-y-2">
                  <label className="form-label">Lote</label>
                  <input name="lote" defaultValue={editingStock.lote} className="input-field" required />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Data de Validade</label>
                  <input name="validade" type="date" defaultValue={editingStock.validade} className="input-field" required />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Quantidade (Doses)</label>
                  <input name="quantidade" type="number" defaultValue={editingStock.quantidade} className="input-field" required />
                </div>
                <button type="submit" className="btn-primary w-full mt-4"><SaveIcon size={20} /> Guardar Alterações</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`tab-item flex items-center gap-2 ${active ? 'tab-item-active' : ''}`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );
}
