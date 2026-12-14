'use client';

import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  ArrowUpCircle,
  ArrowDownCircle,
  Users,
  ShieldCheck,
  User,
  Trash2,
  MapPin,
  KeyRound,
  History,
} from 'lucide-react';
import { Project, StockMovement, UserProfile, UserRole } from '@/types';

interface ProjectsAndMovementsViewProps {
  projects: Project[];
  movements: StockMovement[];
  users: UserProfile[];
  currentUser: UserProfile;
  onCreateProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeleteProject: (id: string) => void;
  onCreateUser: (user: Omit<UserProfile, 'id' | 'createdAt'>) => void;
  onDeleteUser: (id: string) => void;
}

export default function ProjectsAndMovementsView({
  projects,
  movements,
  users,
  currentUser,
  onCreateProject,
  onDeleteProject,
  onCreateUser,
  onDeleteUser,
}: ProjectsAndMovementsViewProps) {
  const isAdmin = currentUser.role === 'ADMIN';
  const [subTab, setSubTab] = useState<'projects' | 'movements' | 'team'>('projects');

  // Form novo projeto
  const [showNewProject, setShowNewProject] = useState(false);
  const [prjName, setPrjName] = useState('');
  const [prjClient, setPrjClient] = useState('');
  const [prjAddress, setPrjAddress] = useState('');

  // Form novo utilizador/PIN
  const [showNewUser, setShowNewUser] = useState(false);
  const [usrName, setUsrName] = useState('');
  const [usrPin, setUsrPin] = useState('');
  const [usrRole, setUsrRole] = useState<UserRole>('STAFF');
  const [usrDept, setUsrDept] = useState('');

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prjName.trim() || !prjClient.trim()) return;
    onCreateProject({
      code: `OBRA-${new Date().getFullYear()}-${String(projects.length + 1).padStart(3, '0')}`,
      name: prjName.trim(),
      clientName: prjClient.trim(),
      address: prjAddress.trim(),
      status: 'ACTIVE',
      createdBy: currentUser.id,
    });
    setPrjName('');
    setPrjClient('');
    setPrjAddress('');
    setShowNewProject(false);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usrName.trim() || !/^\d{4}$/.test(usrPin)) {
      alert('O PIN deve ter exatamente 4 dígitos numéricos.');
      return;
    }
    if (users.some((u) => u.pin === usrPin && u.isActive)) {
      alert('Este PIN já está atribuído a outro utilizador.');
      return;
    }
    onCreateUser({
      name: usrName.trim(),
      pin: usrPin,
      role: usrRole,
      department: usrDept.trim() || (usrRole === 'ADMIN' ? 'Gestão' : 'Equipa Técnica'),
      isActive: true,
    });
    setUsrName('');
    setUsrPin('');
    setUsrDept('');
    setShowNewUser(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navegação */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSubTab('projects')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              subTab === 'projects' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FolderKanban className="w-4 h-4 text-blue-400" />
            <span>Projetos / Obras ({projects.length})</span>
          </button>

          <button
            onClick={() => setSubTab('movements')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              subTab === 'movements' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="w-4 h-4 text-emerald-400" />
            <span>Histórico de Entradas & Saídas ({movements.length})</span>
          </button>

          <button
            onClick={() => setSubTab('team')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              subTab === 'team' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4 text-purple-400" />
            <span>Equipa & PINs ({users.length})</span>
          </button>
        </div>

        {isAdmin && subTab === 'projects' && (
          <button
            onClick={() => setShowNewProject(!showNewProject)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Projeto / Obra</span>
          </button>
        )}

        {isAdmin && subTab === 'team' && (
          <button
            onClick={() => setShowNewUser(!showNewUser)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Funcionário / PIN</span>
          </button>
        )}
      </div>

      {/* 1. PROJETOS / OBRAS */}
      {subTab === 'projects' && (
        <div className="space-y-4">
          {showNewProject && isAdmin && (
            <form
              onSubmit={handleAddProject}
              className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nome do Projeto / Obra *</label>
                <input
                  type="text"
                  value={prjName}
                  onChange={(e) => setPrjName(e.target.value)}
                  placeholder="Ex: Instalação Hotel Centro"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cliente *</label>
                <input
                  type="text"
                  value={prjClient}
                  onChange={(e) => setPrjClient(e.target.value)}
                  placeholder="Ex: Grupo Hoteleiro SA"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Morada / Local</label>
                <input
                  type="text"
                  value={prjAddress}
                  onChange={(e) => setPrjAddress(e.target.value)}
                  placeholder="Ex: Porto"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold"
                >
                  Criar Projeto
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewProject(false)}
                  className="px-3 py-2 border border-slate-300 bg-white rounded-lg text-xs"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((prj) => {
              const prjMovs = movements.filter((m) => m.projectId === prj.id && m.type === 'EXIT');
              const totalCost = prjMovs.reduce((s, m) => s + m.totalCost, 0);
              const totalUnits = prjMovs.reduce((s, m) => s + m.quantity, 0);

              return (
                <div
                  key={prj.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">
                        {prj.code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        ATIVO
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-base">{prj.name}</h4>
                    <p className="text-xs text-slate-600">{prj.clientName}</p>
                    {prj.address && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {prj.address}
                      </p>
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Retiradas registadas:</span>
                      <strong className="text-slate-800">{prjMovs.length} mov. ({totalUnits} un.)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Custo de Material alocado:</span>
                      <strong className="font-mono text-blue-700">{totalCost.toFixed(2)} €</strong>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          if (confirm(`Eliminar o projeto "${prj.name}"?`)) onDeleteProject(prj.id);
                        }}
                        className="text-xs text-slate-400 hover:text-red-600 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. HISTÓRICO DE MOVIMENTAÇÕES */}
      {subTab === 'movements' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Artigo</th>
                  <th className="py-3 px-4 text-center">Qtd</th>
                  <th className="py-3 px-4">Destino / Projeto</th>
                  <th className="py-3 px-4">Operador (PIN)</th>
                  <th className="py-3 px-4 text-right">Custo</th>
                  <th className="py-3 px-4 text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      {mov.type === 'ENTRY' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <ArrowDownCircle className="w-3 h-3" /> ENTRADA
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                          <ArrowUpCircle className="w-3 h-3" /> SAÍDA
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-[10px] text-slate-400 block">{mov.itemCode}</span>
                      <span className="font-semibold text-slate-800">{mov.itemName}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold">
                      {mov.type === 'ENTRY' ? '+' : '-'}{mov.quantity} {mov.unit}
                    </td>
                    <td className="py-3 px-4">
                      {mov.projectCode ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-semibold text-[11px]">
                          {mov.destination}
                        </span>
                      ) : (
                        <span className="text-slate-600">{mov.destination}</span>
                      )}
                      {mov.notes && <span className="block text-[10px] text-slate-400 mt-0.5">{mov.notes}</span>}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-800">{mov.userName}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-800">
                      {mov.totalCost.toFixed(2)} €
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {new Date(mov.createdAt).toLocaleDateString('pt-PT')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. EQUIPA & PINS */}
      {subTab === 'team' && (
        <div className="space-y-4">
          {showNewUser && isAdmin && (
            <form
              onSubmit={handleAddUser}
              className="bg-purple-50/70 border border-purple-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nome *</label>
                <input
                  type="text"
                  value={usrName}
                  onChange={(e) => setUsrName(e.target.value)}
                  placeholder="Ex: Pedro Santos"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">PIN (4 dígitos) *</label>
                <input
                  type="text"
                  maxLength={4}
                  value={usrPin}
                  onChange={(e) => setUsrPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ex: 2222"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Perfil</label>
                <select
                  value={usrRole}
                  onChange={(e) => setUsrRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                >
                  <option value="STAFF">Funcionário (Retirar Stock)</option>
                  <option value="ADMIN">Gestor (Controlo Total)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Departamento</label>
                <input
                  type="text"
                  value={usrDept}
                  onChange={(e) => setUsrDept(e.target.value)}
                  placeholder="Ex: Eletricidade"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <button
                type="submit"
                className="py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold"
              >
                Adicionar PIN
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {users.map((u) => (
              <div
                key={u.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl ${
                      u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {u.role === 'ADMIN' ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{u.name}</h4>
                    <p className="text-[11px] text-slate-500">{u.department}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-slate-600 mt-1">
                      <KeyRound className="w-3 h-3" /> PIN: {isAdmin ? u.pin : '••••'}
                    </span>
                  </div>
                </div>
                {isAdmin && u.id !== currentUser.id && (
                  <button
                    onClick={() => {
                      if (confirm(`Remover utilizador "${u.name}"?`)) onDeleteUser(u.id);
                    }}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
