import {
  Item,
  Budget,
  FloorPlan,
  Project,
  StockMovement,
  UserProfile,
  EquipmentAmortization,
  AmortizationUsage,
} from '@/types';

const STORAGE_KEY = 'stocklumar_db_v2';

export interface ClientDatabase {
  items: Item[];
  budgets: Budget[];
  floorPlans: FloorPlan[];
  projects: Project[];
  movements: StockMovement[];
  users: UserProfile[];
}

const DEFAULT_WAREHOUSE_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="%23e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="800" fill="%23f8fafc"/>
  <rect width="1200" height="800" fill="url(%23grid)"/>
  <rect x="30" y="30" width="1140" height="740" fill="none" stroke="%23334155" stroke-width="8" rx="8"/>
  <rect x="40" y="320" width="20" height="160" fill="%233b82f6"/>
  <text x="50" y="405" font-family="sans-serif" font-size="12" font-weight="bold" fill="%23ffffff" transform="rotate(-90 50,405)" text-anchor="middle">CAIS DE CARGA / DESCARGA</text>
  <rect x="50" y="50" width="220" height="180" fill="%23e0f2fe" stroke="%230284c7" stroke-width="3" rx="4"/>
  <text x="160" y="145" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230369a1" text-anchor="middle">ESCRITORIO &amp; RECECAO</text>
  <rect x="340" y="70" width="90" height="440" fill="%23dbeafe" stroke="%232563eb" stroke-width="2" rx="4"/>
  <text x="385" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%231e40af" transform="rotate(-90 385,290)" text-anchor="middle">CORREDOR A - MATERIAL ELETRICO</text>
  <rect x="510" y="70" width="90" height="440" fill="%23fef3c7" stroke="%23d97706" stroke-width="2" rx="4"/>
  <text x="555" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23b45309" transform="rotate(-90 555,290)" text-anchor="middle">CORREDOR B - PINTURA &amp; QUIMICOS</text>
  <rect x="680" y="70" width="90" height="440" fill="%23e0e7ff" stroke="%234f46e5" stroke-width="2" rx="4"/>
  <text x="725" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%234338ca" transform="rotate(-90 725,290)" text-anchor="middle">CORREDOR C - FERRAMENTAS</text>
  <rect x="850" y="70" width="290" height="320" fill="%23f3e8ff" stroke="%239333ea" stroke-width="3" rx="6"/>
  <text x="995" y="105" font-family="sans-serif" font-size="15" font-weight="bold" fill="%237e22ce" text-anchor="middle">PARQUE DE MAQUINAS</text>
  <line x1="850" y1="230" x2="1140" y2="230" stroke="%23c084fc" stroke-dasharray="6,6" stroke-width="2"/>
  <text x="995" y="180" font-family="sans-serif" font-size="12" fill="%236b21a8" text-anchor="middle">Baia 1 - Geradores &amp; Compressores</text>
  <text x="995" y="300" font-family="sans-serif" font-size="12" fill="%236b21a8" text-anchor="middle">Baia 2 - Betoneiras &amp; Martelos</text>
  <rect x="850" y="440" width="290" height="290" fill="%23f1f5f9" stroke="%2364748b" stroke-width="2" rx="4"/>
  <text x="995" y="590" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23334155" text-anchor="middle">BANCADA DE TESTES &amp; REVISOES</text>
  <rect x="340" y="580" width="430" height="150" fill="%23ffedd5" stroke="%23ea580c" stroke-width="2" rx="4"/>
  <text x="555" y="660" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23c2410c" text-anchor="middle">ZONA DE PALETES - INERTES &amp; CIMENTO</text>
</svg>`;

const DEFAULT_YARD_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <pattern id="gridYard" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="%23e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="800" fill="%23fafaf9"/>
  <rect width="1200" height="800" fill="url(%23gridYard)"/>
  <rect x="40" y="40" width="1120" height="720" fill="none" stroke="%2344403c" stroke-width="6" stroke-dasharray="12,6" rx="6"/>
  <rect x="80" y="80" width="260" height="150" fill="%23dcfce7" stroke="%2316a34a" stroke-width="3" rx="4"/>
  <text x="210" y="160" font-family="sans-serif" font-size="15" font-weight="bold" fill="%2315803d" text-anchor="middle">GABINETE DE OBRA</text>
  <rect x="400" y="80" width="340" height="180" fill="%23f3e8ff" stroke="%239333ea" stroke-width="3" rx="4"/>
  <text x="570" y="175" font-family="sans-serif" font-size="15" font-weight="bold" fill="%237e22ce" text-anchor="middle">CONTENTOR FERRAMENTAS</text>
  <rect x="800" y="80" width="320" height="340" fill="%23e2e8f0" stroke="%23475569" stroke-width="2" rx="4"/>
  <text x="960" y="255" font-family="sans-serif" font-size="15" font-weight="bold" fill="%231e293b" text-anchor="middle">PARQUE DE ANDAIMES</text>
  <rect x="360" y="380" width="380" height="340" fill="%23ffedd5" stroke="%23ea580c" stroke-width="2" rx="4"/>
  <text x="550" y="555" font-family="sans-serif" font-size="16" font-weight="bold" fill="%239a3412" text-anchor="middle">CENTRAL DE MISTURA &amp; BETAO</text>
</svg>`;

export const SEED_USERS: UserProfile[] = [
  {
    id: 'usr-admin-1',
    name: 'Luís Martinho (Gestor)',
    role: 'ADMIN',
    pin: '1234',
    department: 'Direção / Gestão',
    isActive: true,
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'usr-staff-1',
    name: 'João Silva',
    role: 'STAFF',
    pin: '0000',
    department: 'Equipa Técnica / Obra',
    isActive: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'usr-staff-2',
    name: 'Maria Costa',
    role: 'STAFF',
    pin: '1111',
    department: 'Armazém & Logística',
    isActive: true,
    createdAt: '2026-02-01T09:00:00.000Z',
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'prj-001',
    code: 'OBRA-2026-001',
    name: 'Remodelação Clínica Boa Saúde',
    clientName: 'Clínica Médica Boa Saúde, Lda',
    address: 'Av. da Liberdade 124, Lisboa',
    description: 'Substituição de quadros elétricos, iluminação LED e infraestrutura de rede.',
    status: 'ACTIVE',
    createdBy: 'usr-admin-1',
    createdAt: '2026-02-10T09:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'prj-002',
    code: 'OBRA-2026-002',
    name: 'Reabilitação Fachada Condomínio Miramar',
    clientName: 'Condomínio Miramar Bloco B',
    address: 'Praceta do Sol Nascente 12, Oeiras',
    description: 'Lavagem hidrofugante, reparação de fissuras e pintura exterior.',
    status: 'ACTIVE',
    createdBy: 'usr-admin-1',
    createdAt: '2026-08-01T09:00:00.000Z',
    updatedAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 'prj-003',
    code: 'OBRA-2026-003',
    name: 'Posto de Carga Solar & Tech',
    clientName: 'Solar & Tech Soluções, Lda',
    address: 'Parque Tecnológico Sintra, Lote 9',
    description: 'Instalação de 4 carregadores rápidos e quadro secundário trifásico.',
    status: 'ACTIVE',
    createdBy: 'usr-admin-1',
    createdAt: '2026-10-15T09:00:00.000Z',
    updatedAt: '2026-11-12T10:00:00.000Z',
  },
];

export const SEED_FLOOR_PLANS: FloorPlan[] = [
  {
    id: 'plan-001',
    name: 'Armazém Principal - Maia (Layout Geral)',
    description: 'Armazém logístico central com corredores de consumíveis, baia de máquinas pesadas e bancada de revisão.',
    imageUrl: DEFAULT_WAREHOUSE_SVG,
    width: 1200,
    height: 800,
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-11-15T10:00:00.000Z',
  },
  {
    id: 'plan-002',
    name: 'Estaleiro de Obras - Cascais',
    description: 'Área operacional de estaleiro com central de betonagem, contentor de ferramentas e parque de andaimes.',
    imageUrl: DEFAULT_YARD_SVG,
    width: 1200,
    height: 800,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-10T14:00:00.000Z',
  },
];

export const SEED_ITEMS: Item[] = [
  {
    id: 'eqp-001',
    code: 'EQP-001',
    type: 'EQUIPMENT',
    name: 'Martelo Demolidor Hilti TE 1000-AVR',
    description: 'Martelo perfurador e demolidor eletropneumático para trabalhos pesados de construção civil.',
    category: 'Ferramentas Pesadas',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80',
    quantity: 2,
    minQuantity: 1,
    unit: 'un',
    costPrice: 2400.0,
    salePrice: 65.0,
    floorPlanId: 'plan-001',
    zone: 'Parque Máquinas - Baia 2',
    positionX: 82.5,
    positionY: 37.0,
    acquisitionDate: '2025-04-10',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 50.0,
    serialNumber: 'HLT-TE1000-8842',
    status: 'ACTIVE',
    maintenanceNotes: 'Revisão periódica a cada 100h de trabalho.',
    createdAt: '2025-04-10T09:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'eqp-002',
    code: 'EQP-002',
    type: 'EQUIPMENT',
    name: 'Gerador Inverter a Gasolina 3500W Silencioso',
    description: 'Gerador de eletricidade portátil com tecnologia inverter para ferramentas sensíveis.',
    category: 'Energia & Iluminação',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
    quantity: 1,
    minQuantity: 1,
    unit: 'un',
    costPrice: 1800.0,
    salePrice: 80.0,
    floorPlanId: 'plan-001',
    zone: 'Parque Máquinas - Baia 1',
    positionX: 82.5,
    positionY: 22.5,
    acquisitionDate: '2025-08-15',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 60.0,
    serialNumber: 'GEN-INV-3500-PT',
    status: 'ACTIVE',
    maintenanceNotes: 'Mudança de óleo a cada 50h de uso.',
    createdAt: '2025-08-15T14:30:00.000Z',
    updatedAt: '2026-10-20T11:00:00.000Z',
  },
  {
    id: 'eqp-003',
    code: 'EQP-003',
    type: 'EQUIPMENT',
    name: 'Nível Laser Rotativo 360° Autonivelante',
    description: 'Nível laser de alta precisão com feixe verde até 500m.',
    category: 'Topografia & Medição',
    imageUrl: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80',
    quantity: 3,
    minQuantity: 1,
    unit: 'un',
    costPrice: 950.0,
    salePrice: 40.0,
    floorPlanId: 'plan-001',
    zone: 'Corredor C - Prateleira 3',
    positionX: 60.5,
    positionY: 25.0,
    acquisitionDate: '2025-01-20',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 35.0,
    serialNumber: 'LSR-360-GRN-221',
    status: 'ACTIVE',
    maintenanceNotes: 'Calibração anual certificada.',
    createdAt: '2025-01-20T08:00:00.000Z',
    updatedAt: '2026-09-15T15:00:00.000Z',
  },
  {
    id: 'eqp-004',
    code: 'EQP-004',
    type: 'EQUIPMENT',
    name: 'Betoneira Elétrica Profissional 180 Litros',
    description: 'Betoneira robusta com motor de 800W e cremalheira em ferro fundido.',
    category: 'Construção Pesada',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=600&q=80',
    quantity: 2,
    minQuantity: 1,
    unit: 'un',
    costPrice: 750.0,
    salePrice: 35.0,
    floorPlanId: 'plan-002',
    zone: 'Central de Mistura & Brita',
    positionX: 45.0,
    positionY: 65.0,
    acquisitionDate: '2024-12-01',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 30.0,
    serialNumber: 'BET-180L-2024-99',
    status: 'ACTIVE',
    maintenanceNotes: 'Limpeza e lubrificação semanal.',
    createdAt: '2024-12-01T10:00:00.000Z',
    updatedAt: '2026-11-10T12:00:00.000Z',
  },
  {
    id: 'art-101',
    code: 'ART-101',
    type: 'CONSUMABLE',
    name: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)',
    description: 'Cabo flexível condutor em cobre para instalações elétricas fixas.',
    category: 'Material Elétrico',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    quantity: 45,
    minQuantity: 10,
    unit: 'rolo',
    costPrice: 42.5,
    salePrice: 68.0,
    floorPlanId: 'plan-001',
    zone: 'Corredor A - Prateleira A1',
    positionX: 32.0,
    positionY: 20.0,
    createdAt: '2026-01-10T11:00:00.000Z',
    updatedAt: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 'art-102',
    code: 'ART-102',
    type: 'CONSUMABLE',
    name: 'Disjuntor Bipolar 16A Curva C Schneider',
    description: 'Disjuntor magnetotérmico para proteção contra sobrecargas em quadros elétricos.',
    category: 'Material Elétrico',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
    quantity: 120,
    minQuantity: 25,
    unit: 'un',
    costPrice: 6.8,
    salePrice: 13.5,
    floorPlanId: 'plan-001',
    zone: 'Corredor A - Prateleira A3',
    positionX: 32.0,
    positionY: 45.0,
    createdAt: '2026-02-14T14:00:00.000Z',
    updatedAt: '2026-11-15T16:30:00.000Z',
  },
  {
    id: 'art-103',
    code: 'ART-103',
    type: 'CONSUMABLE',
    name: 'Tinta Plástica Branca Mate (15L)',
    description: 'Tinta acrílica de alta cobertura e lavabilidade para paredes e tetos.',
    category: 'Pintura & Acabamentos',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
    quantity: 18,
    minQuantity: 5,
    unit: 'lata',
    costPrice: 38.0,
    salePrice: 62.0,
    floorPlanId: 'plan-001',
    zone: 'Corredor B - Prateleira B2',
    positionX: 46.5,
    positionY: 30.0,
    createdAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-11-08T18:00:00.000Z',
  },
  {
    id: 'art-104',
    code: 'ART-104',
    type: 'CONSUMABLE',
    name: 'Cimento Portland Cinzento 32.5N (Saco 25kg)',
    description: 'Cimento composto de alta resistência inicial para betões correntes.',
    category: 'Construção Pesada',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
    quantity: 80,
    minQuantity: 20,
    unit: 'saco',
    costPrice: 4.1,
    salePrice: 6.9,
    floorPlanId: 'plan-001',
    zone: 'Zona de Paletes - Inertes',
    positionX: 46.5,
    positionY: 82.0,
    createdAt: '2026-05-10T09:00:00.000Z',
    updatedAt: '2026-11-14T08:00:00.000Z',
  },
];

export const SEED_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-001',
    itemId: 'art-101',
    itemCode: 'ART-101',
    itemName: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)',
    type: 'EXIT',
    quantity: 3,
    unit: 'rolo',
    unitCost: 42.5,
    totalCost: 127.5,
    userId: 'usr-staff-1',
    userName: 'João Silva',
    userRole: 'STAFF',
    projectId: 'prj-001',
    projectCode: 'OBRA-2026-001',
    projectName: 'Remodelação Clínica Boa Saúde',
    destination: 'OBRA-2026-001 — Remodelação Clínica Boa Saúde',
    notes: 'Passagem de cabos no 3º piso.',
    createdAt: '2026-11-14T10:30:00.000Z',
  },
  {
    id: 'mov-002',
    itemId: 'art-103',
    itemCode: 'ART-103',
    itemName: 'Tinta Plástica Branca Mate (15L)',
    type: 'EXIT',
    quantity: 4,
    unit: 'lata',
    unitCost: 38.0,
    totalCost: 152.0,
    userId: 'usr-staff-2',
    userName: 'Maria Costa',
    userRole: 'STAFF',
    projectId: 'prj-002',
    projectCode: 'OBRA-2026-002',
    projectName: 'Reabilitação Fachada Condomínio Miramar',
    destination: 'OBRA-2026-002 — Reabilitação Fachada Condomínio Miramar',
    notes: '1ª demão na fachada sul.',
    createdAt: '2026-11-16T14:15:00.000Z',
  },
  {
    id: 'mov-003',
    itemId: 'art-102',
    itemCode: 'ART-102',
    itemName: 'Disjuntor Bipolar 16A Curva C Schneider',
    type: 'ENTRY',
    quantity: 30,
    unit: 'un',
    unitCost: 6.8,
    totalCost: 204.0,
    userId: 'usr-admin-1',
    userName: 'Luís Martinho (Gestor)',
    userRole: 'ADMIN',
    destination: 'Reposição de Armazém (Fornecedor Rexel)',
    notes: 'Fatura #2026/8812',
    createdAt: '2026-11-17T09:00:00.000Z',
  },
  {
    id: 'mov-004',
    itemId: 'art-104',
    itemCode: 'ART-104',
    itemName: 'Cimento Portland Cinzento 32.5N (Saco 25kg)',
    type: 'EXIT',
    quantity: 5,
    unit: 'saco',
    unitCost: 4.1,
    totalCost: 20.5,
    userId: 'usr-staff-1',
    userName: 'João Silva',
    userRole: 'STAFF',
    destination: 'Reparação rápida do pavimento do armazém',
    notes: 'Sem projeto associado — manutenção interna.',
    createdAt: '2026-11-18T11:45:00.000Z',
  },
];

export const SEED_BUDGETS: Budget[] = [
  {
    id: 'orc-001',
    code: 'ORC-2026-001',
    title: 'Remodelação Elétrica e Iluminação - Clínica Médica Lda',
    clientName: 'Clínica Médica Boa Saúde, Lda',
    clientEmail: 'geral@clinicaboasaude.pt',
    clientPhone: '+351 912 345 678',
    clientAddress: 'Avenida da Liberdade 124, 3º Dto, Lisboa',
    clientNif: '509876543',
    date: '2026-02-15',
    validUntil: '2026-03-15',
    status: 'COMPLETED',
    items: [
      { id: 'bi-1', itemId: 'art-101', name: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)', code: 'ART-101', quantity: 6, unit: 'rolo', unitPrice: 68.0, total: 408.0 },
      { id: 'bi-2', itemId: 'art-102', name: 'Disjuntor Bipolar 16A Curva C Schneider', code: 'ART-102', quantity: 18, unit: 'un', unitPrice: 13.5, total: 243.0 },
    ],
    equipments: [
      { id: 'be-1', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 3, amortizationRate: 150.0, clientCharge: 195.0, total: 195.0 },
      { id: 'be-2', equipmentId: 'eqp-003', name: 'Nível Laser Rotativo 360° Autonivelante', code: 'EQP-003', daysOrUsage: 2, amortizationRate: 70.0, clientCharge: 80.0, total: 80.0 },
    ],
    labourCost: 1250.0,
    discount: 50.0,
    taxRate: 23,
    subtotal: 2126.0,
    taxAmount: 488.98,
    totalAmount: 2614.98,
    notes: 'Prazo de execução: 5 dias úteis com garantia de 2 anos.',
    createdAt: '2026-02-15T10:00:00.000Z',
    updatedAt: '2026-02-28T18:00:00.000Z',
  },
  {
    id: 'orc-002',
    code: 'ORC-2026-002',
    title: 'Pavimentação Exterior e Muro de Suporte - Vivenda Cascais',
    clientName: 'António Ferreira da Silva',
    clientEmail: 'antonio.ferreira@gmail.com',
    clientPhone: '+351 933 221 100',
    clientAddress: 'Rua das Flores 45, Cascais',
    clientNif: '215432987',
    date: '2026-05-10',
    validUntil: '2026-06-10',
    status: 'COMPLETED',
    items: [
      { id: 'bi-3', itemId: 'art-104', name: 'Cimento Portland Cinzento 32.5N (Saco 25kg)', code: 'ART-104', quantity: 40, unit: 'saco', unitPrice: 6.9, total: 276.0 },
    ],
    equipments: [
      { id: 'be-3', equipmentId: 'eqp-004', name: 'Betoneira Elétrica Profissional 180 Litros', code: 'EQP-004', daysOrUsage: 8, amortizationRate: 240.0, clientCharge: 280.0, total: 280.0 },
      { id: 'be-4', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 5, amortizationRate: 250.0, clientCharge: 325.0, total: 325.0 },
      { id: 'be-5', equipmentId: 'eqp-002', name: 'Gerador Inverter a Gasolina 3500W Silencioso', code: 'EQP-002', daysOrUsage: 4, amortizationRate: 240.0, clientCharge: 320.0, total: 320.0 },
    ],
    labourCost: 1900.0,
    discount: 0.0,
    taxRate: 23,
    subtotal: 3101.0,
    taxAmount: 713.23,
    totalAmount: 3814.23,
    notes: 'Inclui preparação de terreno e fornecimento de inertes.',
    createdAt: '2026-05-10T11:00:00.000Z',
    updatedAt: '2026-05-25T16:00:00.000Z',
  },
  {
    id: 'orc-003',
    code: 'ORC-2026-003',
    title: 'Pintura Geral e Reabilitação de Fachada - Condomínio Miramar',
    clientName: 'Condomínio Miramar Bloco B',
    clientEmail: 'administracao@condominiomiramar.pt',
    clientPhone: '+351 214 555 999',
    clientAddress: 'Praceta do Sol Nascente 12, Oeiras',
    clientNif: '501234567',
    date: '2026-08-01',
    validUntil: '2026-09-01',
    status: 'APPROVED',
    items: [
      { id: 'bi-4', itemId: 'art-103', name: 'Tinta Plástica Branca Mate (15L)', code: 'ART-103', quantity: 12, unit: 'lata', unitPrice: 62.0, total: 744.0 },
    ],
    equipments: [
      { id: 'be-6', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 4, amortizationRate: 200.0, clientCharge: 260.0, total: 260.0 },
      { id: 'be-7', equipmentId: 'eqp-003', name: 'Nível Laser Rotativo 360° Autonivelante', code: 'EQP-003', daysOrUsage: 4, amortizationRate: 140.0, clientCharge: 160.0, total: 160.0 },
    ],
    labourCost: 2800.0,
    discount: 100.0,
    taxRate: 23,
    subtotal: 3864.0,
    taxAmount: 888.72,
    totalAmount: 4752.72,
    notes: 'Trabalhos de limpeza hidrofugante e 2 demãos de tinta acrílica.',
    createdAt: '2026-08-01T09:30:00.000Z',
    updatedAt: '2026-08-10T14:20:00.000Z',
  },
];

function getInitialSeed(): ClientDatabase {
  return {
    items: SEED_ITEMS,
    budgets: SEED_BUDGETS,
    floorPlans: SEED_FLOOR_PLANS,
    projects: SEED_PROJECTS,
    movements: SEED_MOVEMENTS,
    users: SEED_USERS,
  };
}

export function loadClientDb(): ClientDatabase {
  if (typeof window === 'undefined') return getInitialSeed();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getInitialSeed();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<ClientDatabase>;
    return {
      items: parsed.items || SEED_ITEMS,
      budgets: parsed.budgets || SEED_BUDGETS,
      floorPlans: parsed.floorPlans || SEED_FLOOR_PLANS,
      projects: parsed.projects || SEED_PROJECTS,
      movements: parsed.movements || SEED_MOVEMENTS,
      users: parsed.users || SEED_USERS,
    };
  } catch {
    return getInitialSeed();
  }
}

export function saveClientDb(db: ClientDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Erro ao gravar localStorage:', err);
  }
}

export function resetClientDb(): ClientDatabase {
  const seed = getInitialSeed();
  saveClientDb(seed);
  return seed;
}

// Cálculo de Amortização a 2 Anos (100% client-side)
export function computeAmortizationReport(items: Item[], budgets: Budget[]) {
  const currentDate = new Date();
  const equipments = items.filter((item) => item.type === 'EQUIPMENT');

  const machines: EquipmentAmortization[] = equipments.map((eq) => {
    const acqCost = eq.costPrice || 0;
    const targetMonths = eq.targetAmortizationMonths || 24;
    const acqDate = eq.acquisitionDate ? new Date(eq.acquisitionDate) : new Date(eq.createdAt);
    const deadlineDate = new Date(acqDate);
    deadlineDate.setMonth(deadlineDate.getMonth() + targetMonths);

    const diffTime = currentDate.getTime() - acqDate.getTime();
    const monthsElapsed = Math.max(0, parseFloat((diffTime / (1000 * 60 * 60 * 24 * 30.4375)).toFixed(1)));
    const msRemaining = deadlineDate.getTime() - currentDate.getTime();
    const daysRemaining = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
    const monthsRemaining = Math.max(0, parseFloat((msRemaining / (1000 * 60 * 60 * 24 * 30.4375)).toFixed(1)));
    const isExpired = msRemaining <= 0;

    const usageHistory: AmortizationUsage[] = [];
    let totalAmortized = 0;
    let pendingAmortization = 0;

    for (const budget of budgets) {
      if (budget.status === 'CANCELLED') continue;
      const allocated = (budget.equipments || []).filter((e) => e.equipmentId === eq.id);
      for (const alloc of allocated) {
        const amount = alloc.amortizationRate || 0;
        usageHistory.push({
          budgetId: budget.id,
          budgetCode: budget.code,
          budgetTitle: budget.title,
          clientName: budget.clientName,
          date: budget.date,
          amount,
          status: budget.status,
        });
        if (budget.status === 'APPROVED' || budget.status === 'COMPLETED') {
          totalAmortized += amount;
        } else if (budget.status === 'DRAFT') {
          pendingAmortization += amount;
        }
      }
    }

    usageHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const remainingToAmortize = Math.max(0, acqCost - totalAmortized);
    const percentageAmortized = acqCost > 0 ? Math.min(100, Math.round((totalAmortized / acqCost) * 100)) : 100;
    const profitGenerated = Math.max(0, totalAmortized - acqCost);
    const isFullyAmortized = totalAmortized >= acqCost;

    const effectiveMonths = Math.max(1, monthsElapsed);
    const monthlyAverageAmortized = parseFloat((totalAmortized / effectiveMonths).toFixed(2));
    const projectedAmortization2Years = parseFloat((monthlyAverageAmortized * targetMonths).toFixed(2));
    const isOnTrack = isFullyAmortized || projectedAmortization2Years >= acqCost;

    return {
      equipmentId: eq.id,
      equipmentCode: eq.code,
      equipmentName: eq.name,
      category: eq.category,
      imageUrl: eq.imageUrl,
      acquisitionCost: acqCost,
      acquisitionDate: acqDate.toISOString().split('T')[0],
      targetMonths,
      targetDeadline: deadlineDate.toISOString().split('T')[0],
      monthsElapsed,
      monthsRemaining,
      daysRemaining,
      isExpired,
      totalAmortized,
      pendingAmortization,
      remainingToAmortize,
      percentageAmortized,
      profitGenerated,
      isFullyAmortized,
      monthlyAverageAmortized,
      projectedAmortization2Years,
      isOnTrack,
      usageHistory,
    };
  });

  const totalEquipmentInvestment = machines.reduce((s, m) => s + m.acquisitionCost, 0);
  const totalAmortized = machines.reduce((s, m) => s + m.totalAmortized, 0);
  const totalRemaining = machines.reduce((s, m) => s + m.remainingToAmortize, 0);
  const totalProfitGenerated = machines.reduce((s, m) => s + m.profitGenerated, 0);
  const fullyAmortizedCount = machines.filter((m) => m.isFullyAmortized).length;
  const onTrackCount = machines.filter((m) => m.isOnTrack).length;

  return {
    summary: {
      totalEquipmentInvestment,
      totalAmortized,
      totalRemaining,
      totalProfitGenerated,
      overallPercentage: totalEquipmentInvestment > 0 ? Math.round((totalAmortized / totalEquipmentInvestment) * 100) : 0,
      totalMachines: machines.length,
      fullyAmortizedCount,
      onTrackCount,
      inRiskCount: machines.length - onTrackCount,
    },
    machines,
  };
}
