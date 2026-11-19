export type ItemType = 'EQUIPMENT' | 'CONSUMABLE';

export type ItemStatus = 'ACTIVE' | 'MAINTENANCE' | 'AMORTIZED' | 'RETIRED';

export interface FloorPlan {
  id: string;
  name: string;
  description?: string;
  imageUrl: string; // Base64 dataURL ou URL de imagem da planta
  width?: number;
  height?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  code: string; // Ex: EQP-001 ou ART-101
  type: ItemType;
  name: string;
  description: string;
  category: string;
  imageUrl?: string;
  quantity: number;
  minQuantity: number;
  unit: string; // un, m, kg, l, etc.
  costPrice: number; // Preço de custo / aquisição da máquina em €
  salePrice: number; // Preço unitário no orçamento / aluguer / hora
  
  // Localização Física na Planta
  floorPlanId?: string; // ID da planta onde o item está localizado
  positionX?: number; // Percentagem horizontal (0 a 100%)
  positionY?: number; // Percentagem vertical (0 a 100%)
  zone?: string; // Descrição textual da localização (ex: "Corredor 2 - Prateleira B", "Baia 3")
  
  // Específico para Equipamentos / Máquinas
  acquisitionDate?: string; // Data da compra (ISO string YYYY-MM-DD)
  targetAmortizationMonths?: number; // Predefinido: 24 meses (2 anos)
  defaultAmortizationRate?: number; // Parcela de amortização cobrada por orçamento (€)
  serialNumber?: string;
  status?: ItemStatus;
  maintenanceNotes?: string;

  createdAt: string;
  updatedAt: string;
}

export interface BudgetItem {
  id: string;
  itemId: string;
  name: string;
  code: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface BudgetEquipment {
  id: string;
  equipmentId: string;
  name: string;
  code: string;
  daysOrUsage: number;
  amortizationRate: number; // Valor imputado à máquina para amortização neste orçamento
  clientCharge: number; // Valor cobrado ao cliente
  total: number;
}

export type BudgetStatus = 'DRAFT' | 'APPROVED' | 'COMPLETED' | 'CANCELLED';

export interface Budget {
  id: string;
  code: string; // Ex: ORC-2026-001
  title: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientNif?: string;
  date: string; // ISO string
  validUntil: string;
  status: BudgetStatus;
  items: BudgetItem[];
  equipments: BudgetEquipment[];
  labourCost: number;
  discount: number;
  taxRate: number; // ex: 23 (%)
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AmortizationUsage {
  budgetId: string;
  budgetCode: string;
  budgetTitle: string;
  clientName: string;
  date: string;
  amount: number;
  status: BudgetStatus;
}

export interface EquipmentAmortization {
  equipmentId: string;
  equipmentCode: string;
  equipmentName: string;
  category: string;
  imageUrl?: string;
  acquisitionCost: number;
  acquisitionDate: string;
  targetMonths: number; // 24 meses
  targetDeadline: string; // acquisitionDate + 24 meses
  
  // Métricas temporais
  monthsElapsed: number;
  monthsRemaining: number;
  daysRemaining: number;
  isExpired: boolean; // se já passaram os 2 anos
  
  // Métricas financeiras
  totalAmortized: number; // apenas orçamentos APPROVED ou COMPLETED
  pendingAmortization: number; // orçamentos DRAFT
  remainingToAmortize: number; // max(0, acquisitionCost - totalAmortized)
  percentageAmortized: number; // (totalAmortized / acquisitionCost) * 100
  profitGenerated: number; // max(0, totalAmortized - acquisitionCost)
  isFullyAmortized: boolean; // se totalAmortized >= acquisitionCost
  
  // Ritmo e Previsão
  monthlyAverageAmortized: number;
  projectedAmortization2Years: number;
  isOnTrack: boolean; // se ritmo atual atinge os 100% dentro dos 2 anos
  
  usageHistory: AmortizationUsage[];
}
