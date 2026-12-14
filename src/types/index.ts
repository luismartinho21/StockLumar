export type ItemType = 'EQUIPMENT' | 'CONSUMABLE';

export type ItemStatus = 'ACTIVE' | 'MAINTENANCE' | 'AMORTIZED' | 'RETIRED';

export type UserRole = 'ADMIN' | 'STAFF';

export type MovementType = 'ENTRY' | 'EXIT';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  pin: string; // PIN de 4 dígitos (ex: "1234" para Gestor, "0000" para Funcionário)
  department?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  code: string; // Ex: OBRA-2026-001
  name: string;
  clientName: string;
  address?: string;
  description?: string;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  type: MovementType; // ENTRY (Gestor adiciona) | EXIT (Funcionário/Gestor remove)
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  userId: string;
  userName: string;
  userRole: UserRole;
  projectId?: string; // Associado a um projeto do gestor (opcional)
  projectCode?: string;
  projectName?: string;
  destination: string; // Para onde foi usado (nome do projeto ou destino livre)
  notes?: string;
  createdAt: string;
}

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
  floorPlanId?: string;
  positionX?: number; // Percentagem horizontal (0 a 100%)
  positionY?: number; // Percentagem vertical (0 a 100%)
  zone?: string;

  // Específico para Equipamentos / Máquinas
  acquisitionDate?: string; // YYYY-MM-DD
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
  amortizationRate: number;
  clientCharge: number;
  total: number;
}

export type BudgetStatus = 'DRAFT' | 'APPROVED' | 'COMPLETED' | 'CANCELLED';

export interface Budget {
  id: string;
  code: string;
  title: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientNif?: string;
  date: string;
  validUntil: string;
  status: BudgetStatus;
  items: BudgetItem[];
  equipments: BudgetEquipment[];
  labourCost: number;
  discount: number;
  taxRate: number;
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
  targetMonths: number;
  targetDeadline: string;

  monthsElapsed: number;
  monthsRemaining: number;
  daysRemaining: number;
  isExpired: boolean;

  totalAmortized: number;
  pendingAmortization: number;
  remainingToAmortize: number;
  percentageAmortized: number;
  profitGenerated: number;
  isFullyAmortized: boolean;

  monthlyAverageAmortized: number;
  projectedAmortization2Years: number;
  isOnTrack: boolean;

  usageHistory: AmortizationUsage[];
}
