'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar, { ActiveTab } from '@/components/Navbar';
import ItemList from '@/components/ItemList';
import BudgetList from '@/components/BudgetList';
import AmortizationDashboard from '@/components/AmortizationDashboard';
import FloorPlanView from '@/components/FloorPlanView';
import ItemModal from '@/components/ItemModal';
import BudgetModal from '@/components/BudgetModal';
import QRCodeModal from '@/components/QRCodeModal';
import QRScannerModal from '@/components/QRScannerModal';
import { Item, Budget, EquipmentAmortization, FloorPlan } from '@/types';
import { 
  Cpu, 
  Package, 
  TrendingUp, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Camera,
  Layers,
  MapPin,
  FileSpreadsheet
} from 'lucide-react';

function MainContent() {
  const searchParams = useSearchParams();

  // Estados principais
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [items, setItems] = useState<Item[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [floorPlans, setFloorPlans] = useState<FloorPlan[]>([]);
  const [amortizationReport, setAmortizationReport] = useState<{
    summary: any;
    machines: EquipmentAmortization[];
  }>({
    summary: {
      totalEquipmentInvestment: 0,
      totalAmortized: 0,
      totalRemaining: 0,
      totalProfitGenerated: 0,
      overallPercentage: 0,
      totalMachines: 0,
      fullyAmortizedCount: 0,
      onTrackCount: 0,
      inRiskCount: 0,
    },
    machines: [],
  });

  const [isLoading, setIsLoading] = useState(true);

  // Estados dos Modais
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedQrItem, setSelectedQrItem] = useState<Item | null>(null);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [itemSearchQuery, setItemSearchQuery] = useState('');

  // Carregar todos os dados (items, budgets, amortização, floor plans)
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [itemsRes, budgetsRes, amortRes, plansRes] = await Promise.all([
        fetch('/api/items'),
        fetch('/api/budgets'),
        fetch('/api/amortization'),
        fetch('/api/floor-plans'),
      ]);

      const itemsData = await itemsRes.json();
      const budgetsData = await budgetsRes.json();
      const amortData = await amortRes.json();
      const plansData = await plansRes.json();

      if (itemsData.success) setItems(itemsData.data);
      if (budgetsData.success) setBudgets(budgetsData.data);
      if (plansData.success) setFloorPlans(plansData.data);
      if (amortData.success) {
        setAmortizationReport({
          summary: amortData.summary,
          machines: amortData.machines,
        });
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Checar parâmetros de URL se existirem
  useEffect(() => {
    const tabParam = searchParams.get('tab') as ActiveTab | null;
    const searchParam = searchParams.get('search');

    if (tabParam && ['dashboard', 'amortization', 'floorplans', 'items', 'budgets'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (searchParam) {
      setItemSearchQuery(searchParam);
      setActiveTab('items');
    }
  }, [searchParams]);

  // Handlers para Artigos
  const handleSaveItem = async (itemData: Partial<Item>) => {
    const isEdit = Boolean(itemData.id);
    const url = isEdit ? `/api/items/${itemData.id}` : '/api/items';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || 'Erro ao guardar artigo');
    }

    await fetchData();
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        await fetchData();
      } else {
        alert(data.error || 'Erro ao eliminar artigo');
      }
    } catch (err) {
      console.error('Erro ao eliminar:', err);
    }
  };

  // Handlers para Orçamentos
  const handleSaveBudget = async (budgetData: Partial<Budget>) => {
    const isEdit = Boolean(budgetData.id);
    const url = isEdit ? `/api/budgets/${budgetData.id}` : '/api/budgets';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(budgetData),
    });

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || 'Erro ao guardar orçamento');
    }

    await fetchData();
  };

  const handleDeleteBudget = async (id: string) => {
    try {
      const res = await fetch(`/api/budgets/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        await fetchData();
      } else {
        alert(data.error || 'Erro ao eliminar orçamento');
      }
    } catch (err) {
      console.error('Erro ao eliminar orçamento:', err);
    }
  };

  // QR Code e Scanner
  const handleShowQrCode = (item: Item) => {
    setSelectedQrItem(item);
    setIsQrModalOpen(true);
  };

  const handleScanSuccess = (decodedText: string) => {
    setIsScannerOpen(false);

    let targetCode = decodedText.trim();
    if (decodedText.includes('search=')) {
      const match = decodedText.match(/search=([^&]+)/);
      if (match && match[1]) targetCode = decodeURIComponent(match[1]);
    } else if (decodedText.startsWith('STOCKLUMAR:')) {
      const parts = decodedText.split(':');
      if (parts.length >= 3) targetCode = parts[2];
    }

    setItemSearchQuery(targetCode);
    setActiveTab('items');

    const matchedItem = items.find(
      (i) => i.code.toUpperCase() === targetCode.toUpperCase() || i.id === targetCode
    );

    if (matchedItem) {
      setSelectedQrItem(matchedItem);
      setIsQrModalOpen(true);
    }
  };

  const machines = items.filter((i) => i.type === 'EQUIPMENT');
  const consumables = items.filter((i) => i.type === 'CONSUMABLE');

  // Cálculos do Dashboard
  const totalStockMaterialValue = consumables.reduce((sum, c) => sum + c.quantity * (c.costPrice || 0), 0);
  const lowStockItems = consumables.filter((c) => c.quantity <= (c.minQuantity || 1));
  const totalApprovedBudgetsAmount = budgets
    .filter((b) => b.status === 'APPROVED' || b.status === 'COMPLETED')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
      {/* Navbar Superior */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenCreateItem={() => {
          setEditingItem(null);
          setIsItemModalOpen(true);
        }}
        onOpenCreateBudget={() => {
          setEditingBudget(null);
          setIsBudgetModalOpen(true);
        }}
        itemsCount={items.length}
        machinesCount={machines.length}
        budgetsCount={budgets.length}
        floorPlansCount={floorPlans.length}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {isLoading ? (
          <div className="min-h-[50vh] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-500 mt-4">A carregar dados do StockLumar...</p>
          </div>
        ) : (
          <>
            {/* 1. ABA: VISÃO GERAL (DASHBOARD) */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Banner de Boas-vindas com Ações Rápidas */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-700/50">
                  <div>
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold tracking-wider uppercase mb-1">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>Painel Central de Controlo</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      StockLumar Equipamentos
                    </h1>
                    <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                      Gestão de património com plantas interativas, importação Excel, etiquetas QR Code e amortização a 2 anos.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setActiveTab('floorplans')}
                      className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-900/40"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>Ver Plantas & Armazém</span>
                    </button>
                    <button
                      onClick={() => setIsScannerOpen(true)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-900/40"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Scan QR da Máquina</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingItem(null);
                        setIsItemModalOpen(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-900/40"
                    >
                      <Cpu className="w-4 h-4" />
                      <span>+ Nova Máquina/Artigo</span>
                    </button>
                  </div>
                </div>

                {/* 4 Cards de Métricas Principais */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Amortização Máquinas */}
                  <div
                    onClick={() => setActiveTab('amortization')}
                    className="bg-white p-5 rounded-2xl border border-purple-200/90 shadow-sm hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                        Amortização a 2 Anos
                      </span>
                      <div className="p-2 bg-purple-50 text-purple-700 rounded-xl group-hover:scale-110 transition">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black font-mono text-purple-950">
                        {amortizationReport.summary.overallPercentage}%
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5">amortizado</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-purple-600 to-emerald-500 h-2 rounded-full"
                        style={{ width: `${Math.min(100, amortizationReport.summary.overallPercentage)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-purple-700 mt-2 font-medium flex items-center justify-between">
                      <span>{amortizationReport.summary.fullyAmortizedCount} máquinas pagas</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </p>
                  </div>

                  {/* Card 2: Plantas & Localização */}
                  <div
                    onClick={() => setActiveTab('floorplans')}
                    className="bg-white p-5 rounded-2xl border border-blue-200/90 shadow-sm hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                        Plantas & Layouts
                      </span>
                      <div className="p-2 bg-blue-50 text-blue-700 rounded-xl group-hover:scale-110 transition">
                        <MapPin className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black font-mono text-slate-900">
                        {floorPlans.length}
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5">instalações / armazéns</span>
                    </div>
                    <p className="text-[11px] text-blue-700 mt-2 font-medium flex items-center justify-between">
                      <span>{items.filter(i => i.positionX !== undefined).length} peças mapeadas</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </p>
                  </div>

                  {/* Card 3: Stock de Consumíveis */}
                  <div
                    onClick={() => setActiveTab('items')}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Stock Consumíveis
                      </span>
                      <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl group-hover:scale-110 transition">
                        <Package className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black font-mono text-slate-900">
                        {consumables.length}
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5">referências</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Valor em armazém: <strong>{totalStockMaterialValue.toFixed(2)} €</strong>
                    </p>
                  </div>

                  {/* Card 4: Faturação de Orçamentos */}
                  <div
                    onClick={() => setActiveTab('budgets')}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Orçamentos Adjudicados
                      </span>
                      <div className="p-2 bg-amber-50 text-amber-700 rounded-xl group-hover:scale-110 transition">
                        <FileText className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl font-black font-mono text-slate-900">
                        {totalApprovedBudgetsAmount.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} €
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      {budgets.filter((b) => b.status === 'APPROVED' || b.status === 'COMPLETED').length} obras aprovadas
                    </p>
                  </div>
                </div>

                {/* Secção Dupla: Progresso de Amortização vs Alertas & Plantas */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Coluna Esquerda: Top Máquinas em Amortização */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-purple-600" />
                          <span>Estado de Amortização das Máquinas (Meta 2 Anos)</span>
                        </h3>
                        <p className="text-xs text-slate-500">
                          Progresso acumulado através das quotas imputadas nos orçamentos
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('amortization')}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-800 flex items-center gap-1"
                      >
                        <span>Ver todas</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      {amortizationReport.machines.slice(0, 4).map((m) => (
                        <div key={m.equipmentId} className="space-y-1.5 p-3 rounded-xl bg-slate-50/80 border border-slate-100">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                                {m.equipmentCode}
                              </span>
                              <span className="font-semibold text-slate-900 truncate max-w-xs sm:max-w-md">
                                {m.equipmentName}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {m.isFullyAmortized ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                  PAGO (+{m.profitGenerated.toFixed(0)}€ lucro)
                                </span>
                              ) : (
                                <span className="text-[10px] font-medium text-slate-600">
                                  Falta: <strong>{m.remainingToAmortize.toFixed(0)} €</strong>
                                </span>
                              )}
                              <span className="font-mono font-bold text-slate-800 text-sm">
                                {m.percentageAmortized}%
                              </span>
                            </div>
                          </div>

                          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-2.5 rounded-full transition-all duration-500 ${
                                m.isFullyAmortized
                                  ? 'bg-emerald-500'
                                  : m.isOnTrack
                                  ? 'bg-blue-600'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, m.percentageAmortized)}%` }}
                            />
                          </div>

                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Amortizado: {m.totalAmortized.toFixed(2)} € de {m.acquisitionCost.toFixed(2)} €</span>
                            <span>Prazo: {m.monthsElapsed} de {m.targetMonths} meses decorridos</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Coluna Direita: Atalho para Plantas & Alertas */}
                  <div className="space-y-6">
                    {/* Atalho Plantas Interativas */}
                    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                          Mapeamento Físico
                        </span>
                        <MapPin className="w-5 h-5 text-emerald-400" />
                      </div>
                      <h4 className="font-bold text-base text-white">Plantas & Localização de Peças</h4>
                      <p className="text-xs text-slate-300">
                        Adicione qualquer imagem de planta (armazém, loja ou estaleiro) e saiba sempre onde cada máquina e peça se encontra. Suporta importação via Excel.
                      </p>
                      <button
                        onClick={() => setActiveTab('floorplans')}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow"
                      >
                        Abrir Mapa de Plantas
                      </button>
                    </div>

                    {/* Alertas Operacionais */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        <span>Avisos & Atenção do Dono</span>
                      </h3>

                      {lowStockItems.length > 0 && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                          <span className="font-bold text-amber-900 block">
                            {lowStockItems.length} Consumível(is) com Stock Baixo:
                          </span>
                          <ul className="text-amber-800 space-y-0.5">
                            {lowStockItems.slice(0, 3).map((item) => (
                              <li key={item.id} className="flex justify-between">
                                <span>{item.name}</span>
                                <strong className="font-mono text-red-600">{item.quantity} {item.unit}</strong>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {amortizationReport.summary.inRiskCount > 0 && (
                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs space-y-1">
                          <span className="font-bold text-purple-900 block">
                            {amortizationReport.summary.inRiskCount} Máquina(s) abaixo do ritmo de 2 anos:
                          </span>
                          <p className="text-purple-700 text-[11px]">
                            Priorize a alocação destas máquinas nos próximos orçamentos para atingir o retorno de investimento a tempo.
                          </p>
                        </div>
                      )}

                      {lowStockItems.length === 0 && amortizationReport.summary.inRiskCount === 0 && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Todos os artigos e máquinas estão com bom stock e ritmo de amortização saudável!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ABA: PLANTAS & LOCALIZAÇÃO DE PEÇAS (FLOOR PLANS & EXCEL) */}
            {activeTab === 'floorplans' && (
              <FloorPlanView
                floorPlans={floorPlans}
                items={items}
                onRefreshData={fetchData}
                onShowQrCode={handleShowQrCode}
                onEditItem={(item) => {
                  setEditingItem(item);
                  setIsItemModalOpen(true);
                }}
              />
            )}

            {/* 3. ABA: AMORTIZAÇÃO 2 ANOS (PAINEL DO DONO) */}
            {activeTab === 'amortization' && (
              <AmortizationDashboard
                machines={amortizationReport.machines}
                summary={amortizationReport.summary}
                onSelectBudget={(budgetId) => {
                  const b = budgets.find((item) => item.id === budgetId);
                  if (b) {
                    setEditingBudget(b);
                    setIsBudgetModalOpen(true);
                  }
                }}
              />
            )}

            {/* 4. ABA: ARTIGOS & MÁQUINAS */}
            {activeTab === 'items' && (
              <ItemList
                items={items}
                onOpenCreateModal={() => {
                  setEditingItem(null);
                  setIsItemModalOpen(true);
                }}
                onEditItem={(item) => {
                  setEditingItem(item);
                  setIsItemModalOpen(true);
                }}
                onDeleteItem={handleDeleteItem}
                onShowQrCode={handleShowQrCode}
                initialSearch={itemSearchQuery}
              />
            )}

            {/* 5. ABA: ORÇAMENTOS */}
            {activeTab === 'budgets' && (
              <BudgetList
                budgets={budgets}
                onOpenCreateModal={() => {
                  setEditingBudget(null);
                  setIsBudgetModalOpen(true);
                }}
                onEditBudget={(budget) => {
                  setEditingBudget(budget);
                  setIsBudgetModalOpen(true);
                }}
                onDeleteBudget={handleDeleteBudget}
              />
            )}
          </>
        )}
      </main>

      {/* Modais Globais */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
        initialData={editingItem}
        floorPlans={floorPlans}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
        initialData={editingBudget}
        availableItems={items}
      />

      <QRCodeModal
        item={selectedQrItem}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">A carregar StockLumar...</div>}>
      <MainContent />
    </Suspense>
  );
}
