'use client';

import React, { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar, { ActiveTab } from '@/components/Navbar';
import ItemList from '@/components/ItemList';
import BudgetList from '@/components/BudgetList';
import AmortizationDashboard from '@/components/AmortizationDashboard';
import FloorPlanView from '@/components/FloorPlanView';
import ProjectsAndMovementsView from '@/components/ProjectsAndMovementsView';
import ItemModal from '@/components/ItemModal';
import BudgetModal from '@/components/BudgetModal';
import QRCodeModal from '@/components/QRCodeModal';
import QRScannerModal from '@/components/QRScannerModal';
import PinAuthModal from '@/components/PinAuthModal';
import StockMovementModal from '@/components/StockMovementModal';
import {
  Item,
  Budget,
  FloorPlan,
  Project,
  StockMovement,
  UserProfile,
  MovementType,
} from '@/types';
import {
  ClientDatabase,
  loadClientDb,
  saveClientDb,
  computeAmortizationReport,
  SEED_USERS,
} from '@/lib/client-db';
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
  MapPin,
  FolderKanban,
  KeyRound,
  ShieldCheck,
  User,
} from 'lucide-react';

function MainContent() {
  const searchParams = useSearchParams();

  const [db, setDb] = useState<ClientDatabase | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile>(SEED_USERS[0]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modais
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedQrItem, setSelectedQrItem] = useState<Item | null>(null);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  const [movementModal, setMovementModal] = useState<{
    isOpen: boolean;
    item: Item | null;
    mode: MovementType;
  }>({ isOpen: false, item: null, mode: 'EXIT' });

  const [itemSearchQuery, setItemSearchQuery] = useState('');

  // Carregar base de dados do localStorage
  useEffect(() => {
    const loaded = loadClientDb();
    setDb(loaded);
    if (loaded.users.length > 0) {
      setCurrentUser(loaded.users[0]);
    }
  }, []);

  // Helper para persistir alterações
  const updateDb = useCallback((updater: (prev: ClientDatabase) => ClientDatabase) => {
    setDb((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveClientDb(next);
      return next;
    });
  }, []);

  // Parâmetros de URL (ex: scan QR)
  useEffect(() => {
    const tabParam = searchParams.get('tab') as ActiveTab | null;
    const searchParam = searchParams.get('search');
    if (tabParam && ['dashboard', 'floorplans', 'projects', 'amortization', 'items', 'budgets'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (searchParam) {
      setItemSearchQuery(searchParam);
      setActiveTab('items');
    }
  }, [searchParams]);

  // Relatório de Amortização calculado em tempo real
  const amortizationReport = useMemo(() => {
    if (!db) {
      return {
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
      };
    }
    return computeAmortizationReport(db.items, db.budgets);
  }, [db]);

  // Handlers de Artigos
  const handleSaveItem = async (itemData: Partial<Item>) => {
    const now = new Date().toISOString();
    updateDb((prev) => {
      if (itemData.id) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemData.id ? { ...i, ...itemData, updatedAt: now } as Item : i
          ),
        };
      }
      const newItem: Item = {
        id: (itemData.type === 'EQUIPMENT' ? 'eqp-' : 'art-') + Date.now(),
        code: (itemData.code || 'ART-NEW').toUpperCase(),
        type: itemData.type || 'CONSUMABLE',
        name: itemData.name || 'Sem nome',
        description: itemData.description || '',
        category: itemData.category || 'Geral',
        imageUrl: itemData.imageUrl || '',
        quantity: Number(itemData.quantity) || 0,
        minQuantity: Number(itemData.minQuantity) || 1,
        unit: itemData.unit || 'un',
        costPrice: Number(itemData.costPrice) || 0,
        salePrice: Number(itemData.salePrice) || 0,
        floorPlanId: itemData.floorPlanId,
        zone: itemData.zone,
        acquisitionDate: itemData.acquisitionDate,
        targetAmortizationMonths: itemData.targetAmortizationMonths || 24,
        defaultAmortizationRate: itemData.defaultAmortizationRate || 0,
        serialNumber: itemData.serialNumber,
        status: itemData.status || 'ACTIVE',
        maintenanceNotes: itemData.maintenanceNotes,
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, items: [newItem, ...prev.items] };
    });
  };

  const handleDeleteItem = (id: string) => {
    updateDb((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== id) }));
  };

  // Handler de Movimentação de Stock (Entrada Gestor / Saída Funcionário com Projeto ou Livre)
  const handleConfirmMovement = (payload: {
    itemId: string;
    type: MovementType;
    quantity: number;
    projectId?: string;
    destination: string;
    notes?: string;
  }) => {
    const now = new Date().toISOString();
    updateDb((prev) => {
      const targetItem = prev.items.find((i) => i.id === payload.itemId);
      if (!targetItem) return prev;

      const delta = payload.type === 'ENTRY' ? payload.quantity : -payload.quantity;
      const newQty = Math.max(0, targetItem.quantity + delta);
      const prj = payload.projectId ? prev.projects.find((p) => p.id === payload.projectId) : undefined;

      const newMovement: StockMovement = {
        id: 'mov-' + Date.now(),
        itemId: targetItem.id,
        itemCode: targetItem.code,
        itemName: targetItem.name,
        type: payload.type,
        quantity: payload.quantity,
        unit: targetItem.unit,
        unitCost: targetItem.costPrice || 0,
        totalCost: payload.quantity * (targetItem.costPrice || 0),
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        projectId: prj?.id,
        projectCode: prj?.code,
        projectName: prj?.name,
        destination: payload.destination,
        notes: payload.notes,
        createdAt: now,
      };

      return {
        ...prev,
        items: prev.items.map((i) =>
          i.id === targetItem.id ? { ...i, quantity: newQty, updatedAt: now } : i
        ),
        movements: [newMovement, ...prev.movements],
      };
    });
  };

  // Handlers de Projetos
  const handleCreateProject = (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newPrj: Project = {
      ...projectData,
      id: 'prj-' + Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    updateDb((prev) => ({ ...prev, projects: [newPrj, ...prev.projects] }));
  };

  const handleDeleteProject = (id: string) => {
    updateDb((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
  };

  // Handlers de Utilizadores / PINs
  const handleCreateUser = (userData: Omit<UserProfile, 'id' | 'createdAt'>) => {
    const newUser: UserProfile = {
      ...userData,
      id: 'usr-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
  };

  const handleDeleteUser = (id: string) => {
    updateDb((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== id) }));
  };

  // Handlers de Orçamentos
  const handleSaveBudget = async (budgetData: Partial<Budget>) => {
    const now = new Date().toISOString();
    const itemsSub = (budgetData.items || []).reduce((acc, c) => acc + c.quantity * c.unitPrice, 0);
    const eqSub = (budgetData.equipments || []).reduce((acc, c) => acc + c.total, 0);
    const subtotal = Math.max(0, itemsSub + eqSub + (budgetData.labourCost || 0) - (budgetData.discount || 0));
    const taxRate = budgetData.taxRate ?? 23;
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    updateDb((prev) => {
      if (budgetData.id) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) =>
            b.id === budgetData.id
              ? { ...b, ...budgetData, subtotal, taxAmount, totalAmount, updatedAt: now } as Budget
              : b
          ),
        };
      }
      const nextNum = prev.budgets.length + 1;
      const newBudget: Budget = {
        ...(budgetData as Budget),
        id: 'orc-' + Date.now(),
        code: budgetData.code || `ORC-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`,
        subtotal,
        taxAmount,
        totalAmount,
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, budgets: [newBudget, ...prev.budgets] };
    });
  };

  const handleDeleteBudget = async (id: string) => {
    updateDb((prev) => ({ ...prev, budgets: prev.budgets.filter((b) => b.id !== id) }));
  };

  // Handlers de Plantas & Excel
  const handleSavePositions = (
    updates: { itemId: string; floorPlanId: string; positionX: number; positionY: number; zone?: string }[]
  ) => {
    const now = new Date().toISOString();
    updateDb((prev) => {
      const map = new Map(updates.map((u) => [u.itemId, u]));
      return {
        ...prev,
        items: prev.items.map((item) => {
          const u = map.get(item.id);
          if (!u) return item;
          return {
            ...item,
            floorPlanId: u.floorPlanId,
            positionX: u.positionX,
            positionY: u.positionY,
            zone: u.zone !== undefined ? u.zone : item.zone,
            updatedAt: now,
          };
        }),
      };
    });
  };

  const handleCreatePlan = (plan: { name: string; description: string; imageUrl: string }) => {
    const now = new Date().toISOString();
    const id = 'plan-' + Date.now();
    const newPlan: FloorPlan = {
      id,
      name: plan.name,
      description: plan.description,
      imageUrl: plan.imageUrl,
      width: 1200,
      height: 800,
      createdAt: now,
      updatedAt: now,
    };
    updateDb((prev) => ({ ...prev, floorPlans: [...prev.floorPlans, newPlan] }));
    return id;
  };

  const handleDeletePlan = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      floorPlans: prev.floorPlans.filter((p) => p.id !== id),
      items: prev.items.map((i) =>
        i.floorPlanId === id ? { ...i, floorPlanId: undefined, positionX: undefined, positionY: undefined } : i
      ),
    }));
  };

  const handleImportExcel = (parsedItems: Partial<Item>[]) => {
    let added = 0;
    let updated = 0;
    const now = new Date().toISOString();

    updateDb((prev) => {
      const nextItems = [...prev.items];
      for (const item of parsedItems) {
        if (!item.code || !item.name) continue;
        const idx = nextItems.findIndex((i) => i.code.toUpperCase() === item.code?.toUpperCase());
        if (idx !== -1) {
          nextItems[idx] = { ...nextItems[idx], ...item, updatedAt: now } as Item;
          updated++;
        } else {
          nextItems.unshift({
            id: (item.type === 'EQUIPMENT' ? 'eqp-' : 'art-') + Date.now() + Math.floor(Math.random() * 1000),
            code: item.code.toUpperCase(),
            type: item.type || 'CONSUMABLE',
            name: item.name,
            description: item.description || '',
            category: item.category || 'Geral',
            quantity: item.quantity ?? 1,
            minQuantity: item.minQuantity ?? 1,
            unit: item.unit || 'un',
            costPrice: item.costPrice || 0,
            salePrice: item.salePrice || 0,
            floorPlanId: item.floorPlanId,
            zone: item.zone,
            positionX: item.positionX,
            positionY: item.positionY,
            status: 'ACTIVE',
            createdAt: now,
            updatedAt: now,
          });
          added++;
        }
      }
      return { ...prev, items: nextItems };
    });

    return { added, updated };
  };

  // QR Scanner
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
    const matched = db?.items.find((i) => i.code.toUpperCase() === targetCode.toUpperCase() || i.id === targetCode);
    if (matched) {
      setSelectedQrItem(matched);
      setIsQrModalOpen(true);
    }
  };

  if (!db) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500 mt-3">A carregar StockLumar...</p>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'ADMIN';
  const consumables = db.items.filter((i) => i.type === 'CONSUMABLE');
  const lowStockItems = consumables.filter((c) => c.quantity <= (c.minQuantity || 1));
  const totalStockMaterialValue = consumables.reduce((s, c) => s + c.quantity * (c.costPrice || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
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
        onOpenPinModal={() => setIsPinModalOpen(true)}
        currentUser={currentUser}
        itemsCount={db.items.length}
        budgetsCount={db.budgets.length}
        floorPlansCount={db.floorPlans.length}
        projectsCount={db.projects.length}
      />

      {/* Barra de Sessão Ativa (PIN Gestor vs Funcionário) */}
      <div
        className={`px-4 py-2 text-xs border-b flex flex-wrap items-center justify-between gap-2 ${
          isAdmin
            ? 'bg-purple-50 border-purple-200 text-purple-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isAdmin ? <ShieldCheck className="w-4 h-4 text-purple-600" /> : <User className="w-4 h-4 text-emerald-600" />}
            <span>
              Modo <strong>{isAdmin ? 'Gestor (Admin)' : 'Funcionário (Staff)'}</strong>: {currentUser.name} —{' '}
              {isAdmin
                ? 'Pode adicionar artigos, entradas de stock, criar projetos e gerir PINs.'
                : 'Pode retirar stock indicando o Projeto do Gestor ou destino livre.'}
            </span>
          </div>
          <button
            onClick={() => setIsPinModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold shadow-sm transition"
          >
            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
            <span>Trocar PIN (Gestor: 1234 | Func.: 0000)</span>
          </button>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Template Empresarial de Gestão de Stocks</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">StockLumar Pro</h1>
                <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                  Controlo de stock com acesso por PIN (Gestor adiciona, Funcionário retira para Projetos ou uso livre), plantas interativas, Excel, QR Code e ROI de máquinas a 2 anos.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setActiveTab('items')}
                  className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg"
                >
                  <Package className="w-4 h-4" />
                  <span>Retirar / Gerir Stock</span>
                </button>
                <button
                  onClick={() => setActiveTab('projects')}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg"
                >
                  <FolderKanban className="w-4 h-4" />
                  <span>Projetos & Saídas</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      setIsItemModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg"
                  >
                    <Cpu className="w-4 h-4" />
                    <span>+ Novo Artigo</span>
                  </button>
                )}
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div onClick={() => setActiveTab('items')} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 uppercase">Artigos em Stock</span>
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div className="mt-3 text-2xl font-black font-mono text-slate-900">{db.items.length}</div>
                <p className="text-[11px] text-slate-500 mt-1">Valor consumíveis: <strong>{totalStockMaterialValue.toFixed(2)} €</strong></p>
              </div>

              <div onClick={() => setActiveTab('projects')} className="bg-white p-5 rounded-2xl border border-indigo-200 shadow-sm hover:shadow-md transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 uppercase">Projetos & Saídas</span>
                  <FolderKanban className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="mt-3 text-2xl font-black font-mono text-indigo-950">{db.projects.length}</div>
                <p className="text-[11px] text-indigo-700 mt-1">{db.movements.length} movimentações registadas</p>
              </div>

              <div onClick={() => setActiveTab('floorplans')} className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm hover:shadow-md transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 uppercase">Plantas Dinâmicas</span>
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="mt-3 text-2xl font-black font-mono text-slate-900">{db.floorPlans.length}</div>
                <p className="text-[11px] text-emerald-700 mt-1">{db.items.filter((i) => i.positionX !== undefined).length} peças mapeadas</p>
              </div>

              <div onClick={() => setActiveTab('amortization')} className="bg-white p-5 rounded-2xl border border-purple-200 shadow-sm hover:shadow-md transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 uppercase">ROI Máquinas (2 Anos)</span>
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <div className="mt-3 text-2xl font-black font-mono text-purple-950">{amortizationReport.summary.overallPercentage}%</div>
                <p className="text-[11px] text-purple-700 mt-1">{amortizationReport.summary.totalMachines} máquinas em amortização</p>
              </div>
            </div>

            {/* Alertas */}
            {lowStockItems.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between text-xs text-amber-900">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span><strong>{lowStockItems.length}</strong> artigo(s) com stock baixo ou mínimo atingido.</span>
                </div>
                <button onClick={() => setActiveTab('items')} className="font-bold underline flex items-center gap-1">
                  Ver Stock <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. STOCK (ARTIGOS & MÁQUINAS) */}
        {activeTab === 'items' && (
          <ItemList
            items={db.items}
            currentUser={currentUser}
            onOpenCreateModal={() => {
              setEditingItem(null);
              setIsItemModalOpen(true);
            }}
            onEditItem={(item) => {
              setEditingItem(item);
              setIsItemModalOpen(true);
            }}
            onDeleteItem={handleDeleteItem}
            onShowQrCode={(item) => {
              setSelectedQrItem(item);
              setIsQrModalOpen(true);
            }}
            onOpenMovement={(item, mode) => setMovementModal({ isOpen: true, item, mode })}
            initialSearch={itemSearchQuery}
          />
        )}

        {/* 3. PROJETOS, MOVIMENTAÇÕES & PINS */}
        {activeTab === 'projects' && (
          <ProjectsAndMovementsView
            projects={db.projects}
            movements={db.movements}
            users={db.users}
            currentUser={currentUser}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
            onCreateUser={handleCreateUser}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {/* 4. PLANTAS & EXCEL */}
        {activeTab === 'floorplans' && (
          <FloorPlanView
            floorPlans={db.floorPlans}
            items={db.items}
            onRefreshData={() => {}}
            onShowQrCode={(item) => {
              setSelectedQrItem(item);
              setIsQrModalOpen(true);
            }}
            onEditItem={(item) => {
              setEditingItem(item);
              setIsItemModalOpen(true);
            }}
            onSavePositions={handleSavePositions}
            onCreatePlan={handleCreatePlan}
            onDeletePlan={handleDeletePlan}
            onImportExcel={handleImportExcel}
          />
        )}

        {/* 5. AMORTIZAÇÃO 2 ANOS */}
        {activeTab === 'amortization' && (
          <AmortizationDashboard
            machines={amortizationReport.machines}
            summary={amortizationReport.summary}
          />
        )}

        {/* 6. ORÇAMENTOS */}
        {activeTab === 'budgets' && (
          <BudgetList
            budgets={db.budgets}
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
      </main>

      {/* Modais */}
      <PinAuthModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        users={db.users}
        currentUser={currentUser}
        onSelectUser={setCurrentUser}
      />

      <StockMovementModal
        isOpen={movementModal.isOpen}
        onClose={() => setMovementModal((p) => ({ ...p, isOpen: false }))}
        item={movementModal.item}
        mode={movementModal.mode}
        projects={db.projects}
        currentUser={currentUser}
        onConfirm={handleConfirmMovement}
      />

      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
        initialData={editingItem}
        floorPlans={db.floorPlans}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
        initialData={editingBudget}
        availableItems={db.items}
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
