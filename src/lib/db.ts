import fs from 'fs';
import path from 'path';
import { Item, Budget, EquipmentAmortization, AmortizationUsage, FloorPlan } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'stocklumar.json');

interface DatabaseSchema {
  items: Item[];
  budgets: Budget[];
  floorPlans: FloorPlan[];
  companySettings: {
    name: string;
    nif: string;
    phone: string;
    email: string;
    address: string;
    currency: string;
  };
}

// Plantas esquemáticas industriais em SVG vetorizado (DataURL limpo e sem dependências externas)
const DEFAULT_WAREHOUSE_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="%23e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="800" fill="%23f8fafc"/>
  <rect width="1200" height="800" fill="url(%23grid)"/>
  
  <!-- Paredes Exteriores -->
  <rect x="30" y="30" width="1140" height="740" fill="none" stroke="%23334155" stroke-width="8" rx="8"/>
  
  <!-- Entrada Principal / Cais de Carga -->
  <rect x="40" y="320" width="20" height="160" fill="%233b82f6"/>
  <text x="50" y="405" font-family="sans-serif" font-size="12" font-weight="bold" fill="%23ffffff" transform="rotate(-90 50,405)" text-anchor="middle">CAIS DE CARGA / DESCARGA</text>
  
  <!-- Zona de Escritório / Receção -->
  <rect x="50" y="50" width="220" height="180" fill="%23e0f2fe" stroke="%230284c7" stroke-width="3" rx="4"/>
  <text x="160" y="145" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230369a1" text-anchor="middle">ESCRITÓRIO & RECEÇÃO</text>
  
  <!-- Corredor A - Prateleiras Materiais Elétricos -->
  <rect x="340" y="70" width="90" height="440" fill="%23dbeafe" stroke="%232563eb" stroke-width="2" rx="4"/>
  <text x="385" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%231e40af" transform="rotate(-90 385,290)" text-anchor="middle">CORREDOR A - MATERIAL ELÉTRICO</text>
  
  <!-- Corredor B - Prateleiras Consumíveis e Tintas -->
  <rect x="510" y="70" width="90" height="440" fill="%23fef3c7" stroke="%23d97706" stroke-width="2" rx="4"/>
  <text x="555" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%23b45309" transform="rotate(-90 555,290)" text-anchor="middle">CORREDOR B - PINTURA & QUÍMICOS</text>
  
  <!-- Corredor C - Ferramentas de Mão & Acessórios -->
  <rect x="680" y="70" width="90" height="440" fill="%23e0e7ff" stroke="%234f46e5" stroke-width="2" rx="4"/>
  <text x="725" y="290" font-family="sans-serif" font-size="14" font-weight="bold" fill="%234338ca" transform="rotate(-90 725,290)" text-anchor="middle">CORREDOR C - FERRAMENTAS & FIXAÇÃO</text>
  
  <!-- Baia de Máquinas Pesadas & Equipamentos de Construção -->
  <rect x="850" y="70" width="290" height="320" fill="%23f3e8ff" stroke="%239333ea" stroke-width="3" rx="6"/>
  <text x="995" y="105" font-family="sans-serif" font-size="16" font-weight="bold" fill="%237e22ce" text-anchor="middle">PARQUE DE MÁQUINAS (AMORTIZAÇÃO)</text>
  <line x1="850" y1="230" x2="1140" y2="230" stroke="%23c084fc" stroke-dasharray="6,6" stroke-width="2"/>
  <text x="995" y="180" font-family="sans-serif" font-size="12" fill="%236b21a8" text-anchor="middle">Baia 1 - Geradores & Compressores</text>
  <text x="995" y="300" font-family="sans-serif" font-size="12" fill="%236b21a8" text-anchor="middle">Baia 2 - Betoneiras & Martelos Pesados</text>

  <!-- Bancada de Manutenção & Testes -->
  <rect x="850" y="440" width="290" height="290" fill="%23f1f5f9" stroke="%2364748b" stroke-width="2" rx="4"/>
  <text x="995" y="590" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23334155" text-anchor="middle">BANCADA DE TESTES & REVISÕES</text>

  <!-- Área de Paletes Inertes e Cimento -->
  <rect x="340" y="580" width="430" height="150" fill="%23ffedd5" stroke="%23ea580c" stroke-width="2" rx="4"/>
  <text x="555" y="660" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23c2410c" text-anchor="middle">ZONA DE PALETES - INERTES & CIMENTO</text>
</svg>`;

const DEFAULT_YARD_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <pattern id="gridYard" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="%23e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="800" fill="%23fafaf9"/>
  <rect width="1200" height="800" fill="url(%23gridYard)"/>
  
  <!-- Vedação do Estaleiro -->
  <rect x="40" y="40" width="1120" height="720" fill="none" stroke="%2344403c" stroke-width="6" stroke-dasharray="12,6" rx="6"/>
  
  <!-- Portão Principal de Viaturas -->
  <rect x="40" y="560" width="20" height="140" fill="%2316a34a"/>
  <text x="50" y="635" font-family="sans-serif" font-size="12" font-weight="bold" fill="%23ffffff" transform="rotate(-90 50,635)" text-anchor="middle">PORTÃO PRINCIPAL</text>

  <!-- Contentor Gabinete de Obra / Fiscalização -->
  <rect x="80" y="80" width="260" height="150" fill="%23dcfce7" stroke="%2316a34a" stroke-width="3" rx="4"/>
  <text x="210" y="160" font-family="sans-serif" font-size="15" font-weight="bold" fill="%2315803d" text-anchor="middle">GABINETE DE OBRA</text>

  <!-- Contentor Ferramentas & Equipamentos Elétricos -->
  <rect x="400" y="80" width="340" height="180" fill="%23f3e8ff" stroke="%239333ea" stroke-width="3" rx="4"/>
  <text x="570" y="175" font-family="sans-serif" font-size="15" font-weight="bold" fill="%237e22ce" text-anchor="middle">CONTENTOR FERRAMENTAS & MÁQUINAS</text>

  <!-- Parque Exterior de Andaimes & Cofragens -->
  <rect x="800" y="80" width="320" height="340" fill="%23e2e8f0" stroke="%23475569" stroke-width="2" rx="4"/>
  <text x="960" y="255" font-family="sans-serif" font-size="15" font-weight="bold" fill="%231e293b" text-anchor="middle">PARQUE DE ANDAIMES & COFRAGEM</text>

  <!-- Zona de Betonagem e Brita -->
  <rect x="360" y="380" width="380" height="340" fill="%23ffedd5" stroke="%23ea580c" stroke-width="2" rx="4"/>
  <text x="550" y="555" font-family="sans-serif" font-size="16" font-weight="bold" fill="%239a3412" text-anchor="middle">CENTRAL DE MISTURA & BETÃO</text>
</svg>`;

const DEFAULT_FLOOR_PLANS: FloorPlan[] = [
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
    name: 'Estaleiro de Obras & Contentores - Cascais',
    description: 'Área operacional de estaleiro com central de betonagem, contentor de ferramentas e parque de andaimes.',
    imageUrl: DEFAULT_YARD_SVG,
    width: 1200,
    height: 800,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-10T14:00:00.000Z',
  }
];

const DEFAULT_ITEMS: Item[] = [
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
    costPrice: 2400.00,
    salePrice: 65.00,
    floorPlanId: 'plan-001',
    zone: 'Parque Máquinas - Baia 2',
    positionX: 82.5,
    positionY: 37.0,
    acquisitionDate: '2025-04-10',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 50.00,
    serialNumber: 'HLT-TE1000-8842',
    status: 'ACTIVE',
    maintenanceNotes: 'Revisão periódica a cada 100h de trabalho. Última revisão em 10/2026.',
    createdAt: '2025-04-10T09:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'eqp-002',
    code: 'EQP-002',
    type: 'EQUIPMENT',
    name: 'Gerador Inverter a Gasolina 3500W Silencioso',
    description: 'Gerador de eletricidade portátil com tecnologia inverter para alimentação de ferramentas sensíveis.',
    category: 'Energia & Iluminação',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
    quantity: 1,
    minQuantity: 1,
    unit: 'un',
    costPrice: 1800.00,
    salePrice: 80.00,
    floorPlanId: 'plan-001',
    zone: 'Parque Máquinas - Baia 1',
    positionX: 82.5,
    positionY: 22.5,
    acquisitionDate: '2025-08-15',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 60.00,
    serialNumber: 'GEN-INV-3500-PT',
    status: 'ACTIVE',
    maintenanceNotes: 'Mudança de óleo a cada 50 horas de uso.',
    createdAt: '2025-08-15T14:30:00.000Z',
    updatedAt: '2026-10-20T11:00:00.000Z',
  },
  {
    id: 'eqp-003',
    code: 'EQP-003',
    type: 'EQUIPMENT',
    name: 'Nível Laser Rotativo 360° Autonivelante',
    description: 'Nível laser de alta precisão com feixe verde para alinhamentos interiores e exteriores até 500m.',
    category: 'Topografia & Medição',
    imageUrl: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80',
    quantity: 3,
    minQuantity: 1,
    unit: 'un',
    costPrice: 950.00,
    salePrice: 40.00,
    floorPlanId: 'plan-001',
    zone: 'Corredor C - Prateleira 3',
    positionX: 60.5,
    positionY: 25.0,
    acquisitionDate: '2025-01-20',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 35.00,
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
    description: 'Betoneira robusta com motor de 800W e cremalheira em ferro fundido para misturas de argamassa e betão.',
    category: 'Construção Pesada',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=600&q=80',
    quantity: 2,
    minQuantity: 1,
    unit: 'un',
    costPrice: 750.00,
    salePrice: 35.00,
    floorPlanId: 'plan-002',
    zone: 'Central de Mistura & Brita',
    positionX: 45.0,
    positionY: 65.0,
    acquisitionDate: '2024-12-01',
    targetAmortizationMonths: 24,
    defaultAmortizationRate: 30.00,
    serialNumber: 'BET-180L-2024-99',
    status: 'ACTIVE',
    maintenanceNotes: 'Limpeza e lubrificação das engrenagens semanal.',
    createdAt: '2024-12-01T10:00:00.000Z',
    updatedAt: '2026-11-10T12:00:00.000Z',
  },
  {
    id: 'art-101',
    code: 'ART-101',
    type: 'CONSUMABLE',
    name: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)',
    description: 'Cabo flexível condutor em cobre para instalações elétricas fixas em edifícios e habitações.',
    category: 'Material Elétrico',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    quantity: 45,
    minQuantity: 10,
    unit: 'rolo',
    costPrice: 42.50,
    salePrice: 68.00,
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
    description: 'Disjuntor magnetotérmico para proteção contra sobrecargas e curto-circuitos em quadros elétricos.',
    category: 'Material Elétrico',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
    quantity: 120,
    minQuantity: 25,
    unit: 'un',
    costPrice: 6.80,
    salePrice: 13.50,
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
    name: 'Tinta Plástica Branca Mate Interior/Exterior (15L)',
    description: 'Tinta acrílica de alta cobertura e lavabilidade para paredes e tetos de acabamento premium.',
    category: 'Pintura & Acabamentos',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
    quantity: 18,
    minQuantity: 5,
    unit: 'lata',
    costPrice: 38.00,
    salePrice: 62.00,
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
    name: 'Cimento Portland Cinzento CEM II 32.5N (Saco 25kg)',
    description: 'Cimento composto de alta resistência inicial para betões correntes e alvenarias.',
    category: 'Construção Pesada',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
    quantity: 80,
    minQuantity: 20,
    unit: 'saco',
    costPrice: 4.10,
    salePrice: 6.90,
    floorPlanId: 'plan-001',
    zone: 'Zona de Paletes - Inertes',
    positionX: 46.5,
    positionY: 82.0,
    createdAt: '2026-05-10T09:00:00.000Z',
    updatedAt: '2026-11-14T08:00:00.000Z',
  }
];

const DEFAULT_BUDGETS: Budget[] = [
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
      { id: 'bi-1', itemId: 'art-101', name: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)', code: 'ART-101', quantity: 6, unit: 'rolo', unitPrice: 68.00, total: 408.00 },
      { id: 'bi-2', itemId: 'art-102', name: 'Disjuntor Bipolar 16A Curva C Schneider', code: 'ART-102', quantity: 18, unit: 'un', unitPrice: 13.50, total: 243.00 },
    ],
    equipments: [
      { id: 'be-1', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 3, amortizationRate: 150.00, clientCharge: 195.00, total: 195.00 },
      { id: 'be-2', equipmentId: 'eqp-003', name: 'Nível Laser Rotativo 360° Autonivelante', code: 'EQP-003', daysOrUsage: 2, amortizationRate: 70.00, clientCharge: 80.00, total: 80.00 },
    ],
    labourCost: 1250.00,
    discount: 50.00,
    taxRate: 23,
    subtotal: 2126.00,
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
      { id: 'bi-3', itemId: 'art-104', name: 'Cimento Portland Cinzento CEM II (Saco 25kg)', code: 'ART-104', quantity: 40, unit: 'saco', unitPrice: 6.90, total: 276.00 },
    ],
    equipments: [
      { id: 'be-3', equipmentId: 'eqp-004', name: 'Betoneira Elétrica Profissional 180 Litros', code: 'EQP-004', daysOrUsage: 8, amortizationRate: 240.00, clientCharge: 280.00, total: 280.00 },
      { id: 'be-4', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 5, amortizationRate: 250.00, clientCharge: 325.00, total: 325.00 },
      { id: 'be-5', equipmentId: 'eqp-002', name: 'Gerador Inverter a Gasolina 3500W Silencioso', code: 'EQP-002', daysOrUsage: 4, amortizationRate: 240.00, clientCharge: 320.00, total: 320.00 },
    ],
    labourCost: 1900.00,
    discount: 0.00,
    taxRate: 23,
    subtotal: 3101.00,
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
      { id: 'bi-4', itemId: 'art-103', name: 'Tinta Plástica Branca Mate Interior/Exterior (15L)', code: 'ART-103', quantity: 12, unit: 'lata', unitPrice: 62.00, total: 744.00 },
    ],
    equipments: [
      { id: 'be-6', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 4, amortizationRate: 200.00, clientCharge: 260.00, total: 260.00 },
      { id: 'be-7', equipmentId: 'eqp-003', name: 'Nível Laser Rotativo 360° Autonivelante', code: 'EQP-003', daysOrUsage: 4, amortizationRate: 140.00, clientCharge: 160.00, total: 160.00 },
    ],
    labourCost: 2800.00,
    discount: 100.00,
    taxRate: 23,
    subtotal: 3864.00,
    taxAmount: 888.72,
    totalAmount: 4752.72,
    notes: 'Trabalhos de limpeza hidrofugante e 2 demãos de tinta acrílica.',
    createdAt: '2026-08-01T09:30:00.000Z',
    updatedAt: '2026-08-10T14:20:00.000Z',
  },
  {
    id: 'orc-004',
    code: 'ORC-2026-004',
    title: 'Instalação de Posto de Carga Elétrica e Quadro Secundário',
    clientName: 'Solar & Tech Soluções, Lda',
    clientEmail: 'compras@solartechenergy.com',
    clientPhone: '+351 966 778 899',
    clientAddress: 'Parque Tecnológico Sintra, Lote 9, Sintra',
    clientNif: '510998877',
    date: '2026-10-18',
    validUntil: '2026-11-25',
    status: 'APPROVED',
    items: [
      { id: 'bi-5', itemId: 'art-101', name: 'Cabo Elétrico H07V-K 3G2.5 mm² (Rolo 100m)', code: 'ART-101', quantity: 8, unit: 'rolo', unitPrice: 68.00, total: 544.00 },
      { id: 'bi-6', itemId: 'art-102', name: 'Disjuntor Bipolar 16A Curva C Schneider', code: 'ART-102', quantity: 12, unit: 'un', unitPrice: 13.50, total: 162.00 },
    ],
    equipments: [
      { id: 'be-8', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 6, amortizationRate: 300.00, clientCharge: 390.00, total: 390.00 },
      { id: 'be-9', equipmentId: 'eqp-002', name: 'Gerador Inverter a Gasolina 3500W Silencioso', code: 'EQP-002', daysOrUsage: 5, amortizationRate: 300.00, clientCharge: 400.00, total: 400.00 },
    ],
    labourCost: 1400.00,
    discount: 0.00,
    taxRate: 23,
    subtotal: 2896.00,
    taxAmount: 666.08,
    totalAmount: 3562.08,
    notes: 'Certificação DGEG incluída.',
    createdAt: '2026-10-18T10:00:00.000Z',
    updatedAt: '2026-10-25T11:00:00.000Z',
  },
  {
    id: 'orc-005',
    code: 'ORC-2026-005',
    title: 'Abertura de Valas e Enchimento em Betão Estrutural',
    clientName: 'Quinta dos Sobreiros Empreendimentos',
    clientEmail: 'obras@sobreiros.pt',
    clientPhone: '+351 917 889 001',
    clientAddress: 'Estrada Nacional 10, Km 42, Setúbal',
    clientNif: '504789123',
    date: '2026-11-05',
    validUntil: '2026-12-05',
    status: 'DRAFT',
    items: [
      { id: 'bi-7', itemId: 'art-104', name: 'Cimento Portland Cinzento CEM II (Saco 25kg)', code: 'ART-104', quantity: 50, unit: 'saco', unitPrice: 6.90, total: 345.00 },
    ],
    equipments: [
      { id: 'be-10', equipmentId: 'eqp-001', name: 'Martelo Demolidor Hilti TE 1000-AVR', code: 'EQP-001', daysOrUsage: 5, amortizationRate: 250.00, clientCharge: 325.00, total: 325.00 },
      { id: 'be-11', equipmentId: 'eqp-004', name: 'Betoneira Elétrica Profissional 180 Litros', code: 'EQP-004', daysOrUsage: 10, amortizationRate: 300.00, clientCharge: 350.00, total: 350.00 },
    ],
    labourCost: 2200.00,
    discount: 50.00,
    taxRate: 23,
    subtotal: 3170.00,
    taxAmount: 729.10,
    totalAmount: 3899.10,
    notes: 'Aguardando confirmação de datas com a fiscalização.',
    createdAt: '2026-11-05T15:00:00.000Z',
    updatedAt: '2026-11-05T15:00:00.000Z',
  }
];

const DEFAULT_COMPANY_SETTINGS = {
  name: 'StockLumar - Gestão de Equipamentos e Obras',
  nif: '509 123 456',
  phone: '+351 210 999 888',
  email: 'geral@stocklumar.pt',
  address: 'Zona Industrial da Maia, Pavilhão 14, 4470 Maia, Portugal',
  currency: 'EUR'
};

function ensureDataFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      items: DEFAULT_ITEMS,
      budgets: DEFAULT_BUDGETS,
      floorPlans: DEFAULT_FLOOR_PLANS,
      companySettings: DEFAULT_COMPANY_SETTINGS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    let changed = false;

    // Garantir retrocompatibilidade com floorPlans
    if (!parsed.floorPlans || parsed.floorPlans.length === 0) {
      parsed.floorPlans = DEFAULT_FLOOR_PLANS;
      changed = true;
    }

    // Se os items ainda não tiverem posições atribuídas, associar
    parsed.items = parsed.items.map((item: Item) => {
      if (!item.floorPlanId) {
        const defaultItem = DEFAULT_ITEMS.find(d => d.id === item.id || d.code === item.code);
        if (defaultItem) {
          changed = true;
          return {
            ...item,
            floorPlanId: defaultItem.floorPlanId,
            zone: defaultItem.zone,
            positionX: defaultItem.positionX,
            positionY: defaultItem.positionY,
          };
        }
      }
      return item;
    });

    if (changed) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
    }

    return parsed;
  } catch (err) {
    console.error('Erro ao ler base de dados JSON:', err);
    return {
      items: DEFAULT_ITEMS,
      budgets: DEFAULT_BUDGETS,
      floorPlans: DEFAULT_FLOOR_PLANS,
      companySettings: DEFAULT_COMPANY_SETTINGS
    };
  }
}

export function saveDatabase(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getDatabase(): DatabaseSchema {
  return ensureDataFile();
}

// Métodos para Plantas / Floor Plans
export function getFloorPlans(): FloorPlan[] {
  const db = getDatabase();
  return db.floorPlans || [];
}

export function getFloorPlanById(id: string): FloorPlan | undefined {
  const db = getDatabase();
  return (db.floorPlans || []).find((p) => p.id === id);
}

export function saveFloorPlan(planData: Omit<FloorPlan, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): FloorPlan {
  const db = getDatabase();
  const now = new Date().toISOString();

  if (!db.floorPlans) db.floorPlans = [];

  if (planData.id) {
    const index = db.floorPlans.findIndex(p => p.id === planData.id);
    if (index !== -1) {
      const updated: FloorPlan = {
        ...db.floorPlans[index],
        ...planData,
        id: planData.id,
        updatedAt: now
      };
      db.floorPlans[index] = updated;
      saveDatabase(db);
      return updated;
    }
  }

  const newPlan: FloorPlan = {
    ...planData,
    id: 'plan-' + Date.now(),
    createdAt: now,
    updatedAt: now
  };
  db.floorPlans.push(newPlan);
  saveDatabase(db);
  return newPlan;
}

export function deleteFloorPlan(id: string): boolean {
  const db = getDatabase();
  if (!db.floorPlans) return false;
  const initialLen = db.floorPlans.length;
  db.floorPlans = db.floorPlans.filter(p => p.id !== id);
  if (db.floorPlans.length !== initialLen) {
    // Limpar referência dos itens associados a esta planta
    db.items = db.items.map(item => {
      if (item.floorPlanId === id) {
        return { ...item, floorPlanId: undefined, positionX: undefined, positionY: undefined, zone: undefined };
      }
      return item;
    });
    saveDatabase(db);
    return true;
  }
  return false;
}

// Atualizar Posição de Item no Mapa
export function updateItemPosition(
  itemId: string,
  floorPlanId: string,
  positionX: number,
  positionY: number,
  zone?: string
): boolean {
  const db = getDatabase();
  const index = db.items.findIndex(i => i.id === itemId || i.code.toLowerCase() === itemId.toLowerCase());
  if (index === -1) return false;

  db.items[index] = {
    ...db.items[index],
    floorPlanId,
    positionX,
    positionY,
    zone: zone !== undefined ? zone : db.items[index].zone,
    updatedAt: new Date().toISOString()
  };
  saveDatabase(db);
  return true;
}

// Importação em Lote via Excel
export function batchImportItems(newItems: Partial<Item>[]): { added: number; updated: number } {
  const db = getDatabase();
  const now = new Date().toISOString();
  let added = 0;
  let updated = 0;

  for (const item of newItems) {
    if (!item.code || !item.name) continue;

    const existingIndex = db.items.findIndex(i => i.code.toUpperCase() === item.code?.toUpperCase());
    if (existingIndex !== -1) {
      db.items[existingIndex] = {
        ...db.items[existingIndex],
        ...item,
        id: db.items[existingIndex].id,
        updatedAt: now
      } as Item;
      updated++;
    } else {
      const isEq = item.type === 'EQUIPMENT';
      const newItem: Item = {
        id: (isEq ? 'eqp-' : 'art-') + Date.now() + Math.floor(Math.random() * 1000),
        code: item.code.toUpperCase(),
        type: item.type || 'CONSUMABLE',
        name: item.name,
        description: item.description || '',
        category: item.category || 'Geral',
        imageUrl: item.imageUrl || '',
        quantity: item.quantity !== undefined ? item.quantity : 1,
        minQuantity: item.minQuantity !== undefined ? item.minQuantity : 1,
        unit: item.unit || 'un',
        costPrice: item.costPrice || 0,
        salePrice: item.salePrice || 0,
        floorPlanId: item.floorPlanId,
        zone: item.zone || '',
        positionX: item.positionX,
        positionY: item.positionY,
        acquisitionDate: item.acquisitionDate || (isEq ? new Date().toISOString().split('T')[0] : undefined),
        targetAmortizationMonths: item.targetAmortizationMonths || 24,
        defaultAmortizationRate: item.defaultAmortizationRate || 0,
        serialNumber: item.serialNumber || '',
        status: item.status || 'ACTIVE',
        maintenanceNotes: item.maintenanceNotes || '',
        createdAt: now,
        updatedAt: now,
      };
      db.items.unshift(newItem);
      added++;
    }
  }

  saveDatabase(db);
  return { added, updated };
}

// Métodos para Artigos e Equipamentos
export function getItems(): Item[] {
  const db = getDatabase();
  return db.items;
}

export function getItemById(id: string): Item | undefined {
  const db = getDatabase();
  return db.items.find((item) => item.id === id || item.code.toLowerCase() === id.toLowerCase());
}

export function saveItem(itemData: Omit<Item, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Item {
  const db = getDatabase();
  const now = new Date().toISOString();

  if (itemData.id) {
    const index = db.items.findIndex(i => i.id === itemData.id);
    if (index !== -1) {
      const updatedItem: Item = {
        ...db.items[index],
        ...itemData,
        id: itemData.id,
        updatedAt: now
      };
      db.items[index] = updatedItem;
      saveDatabase(db);
      return updatedItem;
    }
  }

  // Novo item
  const newId = (itemData.type === 'EQUIPMENT' ? 'eqp-' : 'art-') + Date.now();
  const newItem: Item = {
    ...itemData,
    id: newId,
    createdAt: now,
    updatedAt: now
  };
  db.items.unshift(newItem);
  saveDatabase(db);
  return newItem;
}

export function deleteItem(id: string): boolean {
  const db = getDatabase();
  const initialLength = db.items.length;
  db.items = db.items.filter(item => item.id !== id);
  if (db.items.length !== initialLength) {
    saveDatabase(db);
    return true;
  }
  return false;
}

// Métodos para Orçamentos
export function getBudgets(): Budget[] {
  const db = getDatabase();
  return db.budgets;
}

export function getBudgetById(id: string): Budget | undefined {
  const db = getDatabase();
  return db.budgets.find(b => b.id === id || b.code.toLowerCase() === id.toLowerCase());
}

export function saveBudget(budgetData: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Budget {
  const db = getDatabase();
  const now = new Date().toISOString();

  // Calcular subtotais e totais se necessário
  const itemsSubtotal = budgetData.items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);
  const equipmentsSubtotal = budgetData.equipments.reduce((acc, curr) => acc + curr.total, 0);
  const subtotalBeforeDiscount = itemsSubtotal + equipmentsSubtotal + (budgetData.labourCost || 0);
  const subtotal = Math.max(0, subtotalBeforeDiscount - (budgetData.discount || 0));
  const taxAmount = (subtotal * (budgetData.taxRate || 23)) / 100;
  const totalAmount = subtotal + taxAmount;

  const calculatedBudget = {
    ...budgetData,
    subtotal,
    taxAmount,
    totalAmount
  };

  if (budgetData.id) {
    const index = db.budgets.findIndex(b => b.id === budgetData.id);
    if (index !== -1) {
      const updatedBudget: Budget = {
        ...db.budgets[index],
        ...calculatedBudget,
        id: budgetData.id,
        updatedAt: now
      };
      db.budgets[index] = updatedBudget;
      saveDatabase(db);
      return updatedBudget;
    }
  }

  // Novo orçamento
  const nextNum = db.budgets.length + 1;
  const nextCode = `ORC-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`;
  const newBudget: Budget = {
    ...calculatedBudget,
    id: 'orc-' + Date.now(),
    code: budgetData.code || nextCode,
    createdAt: now,
    updatedAt: now
  };
  db.budgets.unshift(newBudget);
  saveDatabase(db);
  return newBudget;
}

export function deleteBudget(id: string): boolean {
  const db = getDatabase();
  const initialLength = db.budgets.length;
  db.budgets = db.budgets.filter(b => b.id !== id);
  if (db.budgets.length !== initialLength) {
    saveDatabase(db);
    return true;
  }
  return false;
}

// Cálculo Especializado de Amortização das Máquinas a 2 Anos
export function getAmortizationReport(): EquipmentAmortization[] {
  const db = getDatabase();
  const currentDate = new Date();

  const equipments = db.items.filter(item => item.type === 'EQUIPMENT');

  return equipments.map(eq => {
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

    for (const budget of db.budgets) {
      if (budget.status === 'CANCELLED') continue;

      const allocatedEquipments = budget.equipments.filter(e => e.equipmentId === eq.id);
      for (const alloc of allocatedEquipments) {
        const amount = alloc.amortizationRate || 0;
        usageHistory.push({
          budgetId: budget.id,
          budgetCode: budget.code,
          budgetTitle: budget.title,
          clientName: budget.clientName,
          date: budget.date,
          amount: amount,
          status: budget.status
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
      usageHistory
    };
  });
}
