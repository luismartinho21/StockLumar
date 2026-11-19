import * as XLSX from 'xlsx';
import { Item, FloorPlan } from '@/types';

export interface ExcelItemRow {
  Código: string;
  Tipo: string; // 'EQUIPAMENTO' ou 'CONSUMÍVEL'
  Nome: string;
  Categoria: string;
  Descrição?: string;
  Quantidade: number;
  Unidade: string;
  'Custo (€)': number;
  'PVP (€)'?: number;
  Planta?: string;
  Zona?: string;
  'Posição X (%)'?: number;
  'Posição Y (%)'?: number;
  'Nº Série'?: string;
  'Data Compra'?: string;
  'Amortização (Meses)'?: number;
  'Quota Orçamento (€)'?: number;
}

export function exportItemsToExcel(items: Item[], floorPlans: FloorPlan[]) {
  const planMap = new Map<string, string>();
  floorPlans.forEach((p) => planMap.set(p.id, p.name));

  const rows: ExcelItemRow[] = items.map((item) => ({
    Código: item.code,
    Tipo: item.type === 'EQUIPMENT' ? 'EQUIPAMENTO' : 'CONSUMÍVEL',
    Nome: item.name,
    Categoria: item.category,
    Descrição: item.description || '',
    Quantidade: item.quantity,
    Unidade: item.unit,
    'Custo (€)': item.costPrice,
    'PVP (€)': item.salePrice || 0,
    Planta: item.floorPlanId ? planMap.get(item.floorPlanId) || item.floorPlanId : '',
    Zona: item.zone || '',
    'Posição X (%)': item.positionX !== undefined ? Number(item.positionX.toFixed(1)) : undefined,
    'Posição Y (%)': item.positionY !== undefined ? Number(item.positionY.toFixed(1)) : undefined,
    'Nº Série': item.serialNumber || '',
    'Data Compra': item.acquisitionDate || '',
    'Amortização (Meses)': item.targetAmortizationMonths || (item.type === 'EQUIPMENT' ? 24 : undefined),
    'Quota Orçamento (€)': item.defaultAmortizationRate || 0,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Definir larguras de colunas ideais
  worksheet['!cols'] = [
    { wch: 12 }, // Código
    { wch: 15 }, // Tipo
    { wch: 35 }, // Nome
    { wch: 20 }, // Categoria
    { wch: 30 }, // Descrição
    { wch: 12 }, // Quantidade
    { wch: 8 },  // Unidade
    { wch: 12 }, // Custo
    { wch: 12 }, // PVP
    { wch: 25 }, // Planta
    { wch: 20 }, // Zona
    { wch: 14 }, // Pos X
    { wch: 14 }, // Pos Y
    { wch: 18 }, // Nº Série
    { wch: 14 }, // Data Compra
    { wch: 18 }, // Amortização
    { wch: 18 }, // Quota Orçamento
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock e Equipamentos');

  const nowStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `StockLumar_Inventario_${nowStr}.xlsx`);
}

export function generateTemplateExcel(floorPlans: FloorPlan[]) {
  const examplePlanName = floorPlans[0]?.name || 'Armazém Principal';

  const templateRows: ExcelItemRow[] = [
    {
      Código: 'EQP-101',
      Tipo: 'EQUIPAMENTO',
      Nome: 'Compressor de Ar 50L 2.5HP Silencioso',
      Categoria: 'Ferramentas Pneumáticas',
      Descrição: 'Compressor de pistão portátil para pintura e grampeamento',
      Quantidade: 1,
      Unidade: 'un',
      'Custo (€)': 350.00,
      'PVP (€)': 25.00,
      Planta: examplePlanName,
      Zona: 'Baia B2',
      'Posição X (%)': 35.5,
      'Posição Y (%)': 42.0,
      'Nº Série': 'CMP-50L-2026',
      'Data Compra': '2026-01-15',
      'Amortização (Meses)': 24,
      'Quota Orçamento (€)': 20.00,
    },
    {
      Código: 'ART-201',
      Tipo: 'CONSUMÍVEL',
      Nome: 'Rolo Fita Isoladora PVC Preta 19mmx20m',
      Categoria: 'Material Elétrico',
      Descrição: 'Fita adesiva isolante de alta aderência antichama',
      Quantidade: 50,
      Unidade: 'un',
      'Custo (€)': 0.85,
      'PVP (€)': 1.95,
      Planta: examplePlanName,
      Zona: 'Prateleira A1',
      'Posição X (%)': 15.0,
      'Posição Y (%)': 25.0,
      'Nº Série': '',
      'Data Compra': '',
      'Amortização (Meses)': undefined,
      'Quota Orçamento (€)': 0,
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateRows);
  worksheet['!cols'] = [
    { wch: 12 }, { wch: 15 }, { wch: 35 }, { wch: 20 }, { wch: 30 },
    { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 12 }, { wch: 25 },
    { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 14 },
    { wch: 18 }, { wch: 18 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Modelo Importação');
  XLSX.writeFile(workbook, 'Modelo_Importacao_StockLumar.xlsx');
}

export async function parseExcelFile(file: File, floorPlans: FloorPlan[]): Promise<Partial<Item>[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  const rawRows = XLSX.utils.sheet_to_json<any>(worksheet);

  // Mapear nome da planta para o ID correspondente
  const planNameToId = new Map<string, string>();
  floorPlans.forEach((p) => {
    planNameToId.set(p.name.toLowerCase().trim(), p.id);
  });

  return rawRows.map((row) => {
    const rawType = String(row.Tipo || row.tipo || '').toUpperCase().trim();
    const isEquipment = rawType.includes('EQUIP') || rawType === 'EQUIPMENT';

    const plantName = String(row.Planta || row.planta || '').toLowerCase().trim();
    const matchedPlanId = planNameToId.get(plantName) || (floorPlans[0]?.id || '');

    const posX = row['Posição X (%)'] !== undefined ? Number(row['Posição X (%)']) : undefined;
    const posY = row['Posição Y (%)'] !== undefined ? Number(row['Posição Y (%)']) : undefined;

    return {
      code: String(row.Código || row.codigo || row.Code || `ITEM-${Math.floor(100 + Math.random() * 900)}`).toUpperCase().trim(),
      name: String(row.Nome || row.nome || row.Name || 'Artigo sem nome').trim(),
      type: isEquipment ? 'EQUIPMENT' : 'CONSUMABLE',
      category: String(row.Categoria || row.categoria || 'Geral').trim(),
      description: String(row.Descrição || row.descricao || row.Description || '').trim(),
      quantity: Number(row.Quantidade || row.quantidade || row.Quantity || 1),
      unit: String(row.Unidade || row.unidade || 'un').trim(),
      costPrice: Number(row['Custo (€)'] || row.Custo || row.custo || 0),
      salePrice: Number(row['PVP (€)'] || row.PVP || row.pvp || row.Preco || 0),
      floorPlanId: matchedPlanId,
      zone: String(row.Zona || row.zona || '').trim(),
      positionX: posX !== undefined && !isNaN(posX) ? Math.min(100, Math.max(0, posX)) : undefined,
      positionY: posY !== undefined && !isNaN(posY) ? Math.min(100, Math.max(0, posY)) : undefined,
      serialNumber: String(row['Nº Série'] || row.serialNumber || '').trim(),
      acquisitionDate: row['Data Compra'] ? String(row['Data Compra']) : undefined,
      targetAmortizationMonths: Number(row['Amortização (Meses)'] || 24),
      defaultAmortizationRate: Number(row['Quota Orçamento (€)'] || 0),
      status: 'ACTIVE',
    };
  });
}
