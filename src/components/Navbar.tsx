'use client';

import React from 'react';
import {
  Layers,
  Cpu,
  TrendingUp,
  FileText,
  Camera,
  Plus,
  LayoutDashboard,
  MapPin,
  FolderKanban,
  ShieldCheck,
  User,
  KeyRound,
} from 'lucide-react';
import { UserProfile } from '@/types';

export type ActiveTab = 'dashboard' | 'floorplans' | 'projects' | 'amortization' | 'items' | 'budgets';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenScanner: () => void;
  onOpenCreateItem: () => void;
  onOpenCreateBudget: () => void;
  onOpenPinModal: () => void;
  currentUser: UserProfile;
  itemsCount: number;
  budgetsCount: number;
  floorPlansCount: number;
  projectsCount: number;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenScanner,
  onOpenCreateItem,
  onOpenCreateBudget,
  onOpenPinModal,
  currentUser,
  itemsCount,
  budgetsCount,
  floorPlansCount,
  projectsCount,
}: NavbarProps) {
  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-400 flex items-center justify-center shadow-lg">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-white">StockLumar</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  TEMPLATE
                </span>
              </div>
              <p className="text-[10px] text-slate-400 -mt-0.5">Stocks, PIN, Plantas & ROI</p>
            </div>
          </div>

          {/* Navegação Desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Início</span>
            </button>

            <button
              onClick={() => setActiveTab('items')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'items' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Stock ({itemsCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'projects' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5 text-amber-400" />
              <span>Projetos & Saídas ({projectsCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('floorplans')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'floorplans' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Plantas ({floorPlansCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('amortization')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'amortization' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>ROI 2 Anos</span>
            </button>

            <button
              onClick={() => setActiveTab('budgets')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'budgets' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Orçamentos ({budgetsCount})</span>
            </button>
          </nav>

          {/* Botões Direita */}
          <div className="flex items-center gap-2">
            {/* Botão Trocar Perfil / PIN */}
            <button
              onClick={onOpenPinModal}
              title="Trocar Utilizador / Introduzir PIN"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                isAdmin
                  ? 'bg-purple-600/20 border-purple-500/50 text-purple-200 hover:bg-purple-600/30'
                  : 'bg-emerald-600/20 border-emerald-500/50 text-emerald-200 hover:bg-emerald-600/30'
              }`}
            >
              {isAdmin ? <ShieldCheck className="w-4 h-4 text-purple-400" /> : <User className="w-4 h-4 text-emerald-400" />}
              <span className="hidden sm:inline max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
              <KeyRound className="w-3 h-3 opacity-70" />
            </button>

            <button
              onClick={onOpenScanner}
              title="Ler QR Code"
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition"
            >
              <Camera className="w-4 h-4 text-emerald-400" />
            </button>

            {isAdmin && (
              <button
                onClick={onOpenCreateItem}
                className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden md:inline">Novo Artigo</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={onOpenCreateBudget}
                className="hidden xl:flex items-center gap-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Orçamento</span>
              </button>
            )}
          </div>
        </div>

        {/* Menu Mobile / Tablet */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-slate-800 text-[11px] overflow-x-auto gap-1">
          <button onClick={() => setActiveTab('dashboard')} className={`px-2 py-1 rounded ${activeTab === 'dashboard' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}>Início</button>
          <button onClick={() => setActiveTab('items')} className={`px-2 py-1 rounded ${activeTab === 'items' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}>Stock</button>
          <button onClick={() => setActiveTab('projects')} className={`px-2 py-1 rounded ${activeTab === 'projects' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>Projetos</button>
          <button onClick={() => setActiveTab('floorplans')} className={`px-2 py-1 rounded ${activeTab === 'floorplans' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>Plantas</button>
          <button onClick={() => setActiveTab('amortization')} className={`px-2 py-1 rounded ${activeTab === 'amortization' ? 'text-purple-400 font-bold' : 'text-slate-400'}`}>ROI 2A</button>
          <button onClick={() => setActiveTab('budgets')} className={`px-2 py-1 rounded ${activeTab === 'budgets' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}>Orçamentos</button>
        </div>
      </div>
    </header>
  );
}
