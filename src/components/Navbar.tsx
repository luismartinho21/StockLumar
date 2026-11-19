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
  Sparkles
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'amortization' | 'floorplans' | 'items' | 'budgets';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenScanner: () => void;
  onOpenCreateItem: () => void;
  onOpenCreateBudget: () => void;
  itemsCount: number;
  machinesCount: number;
  budgetsCount: number;
  floorPlansCount: number;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenScanner,
  onOpenCreateItem,
  onOpenCreateBudget,
  itemsCount,
  machinesCount,
  budgetsCount,
  floorPlansCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo e Nome da Aplicação */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  StockLumar
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 -mt-0.5">Equipamentos, QR Code & Plantas</p>
            </div>
          </div>

          {/* Abas Centrais de Navegação */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Visão Geral</span>
            </button>

            <button
              onClick={() => setActiveTab('floorplans')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'floorplans'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Plantas & Armazém</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                {floorPlansCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('amortization')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition relative ${
                activeTab === 'amortization'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Amortização 2 Anos</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500 text-slate-950 font-bold">
                ROI
              </span>
            </button>

            <button
              onClick={() => setActiveTab('items')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'items'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Artigos & Máquinas</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {itemsCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('budgets')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === 'budgets'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Orçamentos</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {budgetsCount}
              </span>
            </button>
          </nav>

          {/* Botões Rápidos da Direita */}
          <div className="flex items-center gap-2">
            {/* Leitor de QR Code */}
            <button
              onClick={onOpenScanner}
              title="Ler QR Code com a Câmara"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition hover:scale-102"
            >
              <Camera className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Scan QR Code</span>
            </button>

            {/* Novo Artigo / Máquina */}
            <button
              onClick={onOpenCreateItem}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Novo Artigo</span>
            </button>

            {/* Novo Orçamento */}
            <button
              onClick={onOpenCreateBudget}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Orçamento</span>
            </button>
          </div>
        </div>

        {/* Menu Mobile Tabs */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-1.5 px-2 rounded-lg font-medium ${
              activeTab === 'dashboard' ? 'text-blue-400 font-bold' : 'text-slate-400'
            }`}
          >
            Visão Geral
          </button>
          <button
            onClick={() => setActiveTab('floorplans')}
            className={`py-1.5 px-2 rounded-lg font-medium flex items-center gap-1 ${
              activeTab === 'floorplans' ? 'text-emerald-400 font-bold' : 'text-slate-400'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            Plantas
          </button>
          <button
            onClick={() => setActiveTab('amortization')}
            className={`py-1.5 px-2 rounded-lg font-medium flex items-center gap-1 ${
              activeTab === 'amortization' ? 'text-purple-400 font-bold' : 'text-slate-400'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Amortização
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`py-1.5 px-2 rounded-lg font-medium ${
              activeTab === 'items' ? 'text-blue-400 font-bold' : 'text-slate-400'
            }`}
          >
            Artigos ({itemsCount})
          </button>
          <button
            onClick={() => setActiveTab('budgets')}
            className={`py-1.5 px-2 rounded-lg font-medium ${
              activeTab === 'budgets' ? 'text-blue-400 font-bold' : 'text-slate-400'
            }`}
          >
            Orçamentos
          </button>
        </div>
      </div>
    </header>
  );
}
