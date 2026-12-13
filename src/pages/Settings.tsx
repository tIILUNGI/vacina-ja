import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Edit, 
  CheckCircle2, 
  XCircle,
  Lock,
  UserCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import apiFetch from '../utils/api';

interface User {
  email?: string;
  id: number;
  username: string;
  role: 'admin' | 'medico' | 'enfermeiro' | 'laboratorio';
  nome_completo: string;
}

export default function Settings() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
    const savedUser = localStorage.getItem('vacina_ja_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await apiFetch('/api/users');
      const data = await res.json().catch(() => []);
      if (res.ok && Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers([]);
        alert((data as any)?.error || 'Erro ao carregar utilizadores.');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Tem certeza que deseja eliminar este utilizador?')) return;
    try {
      const res = await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) fetchUsers();
      else alert((data as any).error || 'Erro ao eliminar utilizador.');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Erro de comunicação ao eliminar utilizador.');
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-400">
        <Lock size={64} strokeWidth={1} className="mb-4" />
        <h2 className="section-title text-lg">Acesso Restrito</h2>
        <p className="page-subtitle">Apenas administradores podem gerir utilizadores.</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="section-title text-lg">Gestão de Utilizadores</h2>
          <p className="page-subtitle">Controle quem tem acesso ao sistema Vacina Já.</p>
        </div>
        <button 
          onClick={() => {
            setEditingUser(null);
            setShowAddForm(true);
          }}
          className="btn-primary"
        >
          <UserPlus size={24} /> Criar Utilizador
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <motion.div 
            key={user.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card flex flex-col items-center text-center relative group"
          >
            <div className={`absolute top-4 right-4 badge ${
              user.role === 'admin' ? 'badge-primary' : 'bg-slate-100 text-slate-500'
            }`}>
              {user.role}
            </div>
            
            <div className="w-16 h-16 bg-brand-primary/10 rounded-lg flex items-center justify-center text-brand-primary mb-4">
              <UserCircle size={40} strokeWidth={1.5} />
            </div>
            
            <h3 className="font-semibold text-slate-900 mb-1">{user.nome_completo}</h3>
            <p className="text-sm text-slate-400 font-medium mb-6">@{user.username}</p>
            
            <div className="flex gap-2 w-full mt-auto">
              <button 
                onClick={() => {
                  setEditingUser(user);
                  setShowAddForm(true);
                }}
                className="btn-secondary flex-1 text-xs py-2"
              >
                <Edit size={14} /> Editar
              </button>
              {user.id !== currentUser?.id && (
                <button 
                  onClick={() => handleDeleteUser(user.id)}
                  className="btn-danger p-2"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add/Edit User Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] border border-slate-200"
            >
              <div className="card-header px-6 pt-6 mb-0 shrink-0">
                <h2 className="section-title">
                  {editingUser ? 'Editar Utilizador' : 'Novo Utilizador'}
                </h2>
                <button onClick={() => setShowAddForm(false)} className="w-9 h-9 flex items-center justify-center bg-slate-50 rounded-md text-slate-400 hover:text-slate-900 transition-all">
                  <X size={20} />
                </button>
              </div>
              <form className="p-6 space-y-4 overflow-y-auto" onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData.entries());
                // Generate temporary password if not editing
                const payload = editingUser ? data : {
                  ...data,
                  temporary_password: data.password
                };
                try {
                  const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
                  const method = editingUser ? 'PUT' : 'POST';
                  const res = await apiFetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  });
                  if (res.ok) {
                    setShowAddForm(false);
                    fetchUsers();
                    if (!editingUser) {
                      alert(`Utilizador criado com sucesso!\n\nNome de utilizador: ${data.username}\nPalavra-passe temporária: ${data.password}\n\nO utilizador deverá usar o "Primeiro Acesso" para ativar a sua conta.`);
                    }
                  } else {
                    const err = await res.json().catch(() => ({}));
                    alert((err as any).error || 'Erro ao guardar utilizador.');
                  }
                } catch (error) {
                  console.error('Error saving user:', error);
                  alert('Erro de comunicação ao guardar utilizador.');
                }
              }}>
                <div className="space-y-2">
                  <label className="form-label">Nome Completo</label>
                  <input name="nome_completo" defaultValue={editingUser?.nome_completo} required className="input-field" placeholder="Ex: João Manuel" />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Nome de Utilizador</label>
                  <input name="username" defaultValue={editingUser?.username} required className="input-field" placeholder="Ex: joao.manuel" />
                </div>
                <div className="space-y-2">
                  <label className="form-label">Email</label>
                  <input name="email" type="email" defaultValue={editingUser?.email || ''} className="input-field" placeholder="Ex: joao@email.com" />
                </div>
                <div className="space-y-2">
                  <label className="form-label">
                    {editingUser ? 'Nova Palavra-passe (opcional)' : 'Palavra-passe Temporária'}
                  </label>
                  <input name="password" type="password" required={!editingUser} className="input-field" placeholder="••••••••" />
                  {!editingUser && <p className="text-xs text-slate-500">Esta será a palavra-passe temporária que o utilizador deverá alterar não primeiro acesso.</p>}
                </div>
                <div className="space-y-2">
                  <label className="form-label">Cargo / Função</label>
                  <select name="role" defaultValue={editingUser?.role || 'enfermeiro'} required className="input-field">
                    <option value="enfermeiro">Enfermeiro</option>
                  <option value="medico">M?dico</option>
                  <option value="laboratorio">Laborat?rio</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancelar</button>
                  <button type="submit" className="btn-primary">
                    {editingUser ? 'Salvar Alterações' : 'Criar Utilizador'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
