'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  MapPin, 
  Plus, 
  Upload, 
  Download, 
  FileSpreadsheet, 
  Search, 
  Cpu, 
  Package, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  Info, 
  Check, 
  AlertCircle,
  Eye,
  Move,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { FloorPlan, Item } from '@/types';
import { exportItemsToExcel, generateTemplateExcel, parseExcelFile } from '@/lib/excel';

interface FloorPlanViewProps {
  floorPlans: FloorPlan[];
  items: Item[];
  onRefreshData: () => Promise<void>;
  onShowQrCode: (item: Item) => void;
  onEditItem: (item: Item) => void;
  selectedItemId?: string;
}

export default function FloorPlanView({
  floorPlans,
  items,
  onRefreshData,
  onShowQrCode,
  onEditItem,
  selectedItemId,
}: FloorPlanViewProps) {
  const [activePlanId, setActivePlanId] = useState<string>(floorPlans[0]?.id || '');
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Item atualmente selecionado para inspeção ou posicionamento
  const [focusedItemId, setFocusedItemId] = useState<string | null>(selectedItemId || null);
  
  // Posições temporárias durante a edição na tela antes de guardar
  const [draftPositions, setDraftPositions] = useState<{ [itemId: string]: { x: number; y: number; zone?: string } }>({});
  const [isSavingPositions, setIsSavingPositions] = useState(false);

  // Modais de Criação de Planta e Importação Excel
  const [isNewPlanModalOpen, setIsNewPlanModalOpen] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanDesc, setNewPlanDesc] = useState('');
  const [newPlanImage, setNewPlanImage] = useState('');
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  // Importação Excel
  const [isExcelPreviewOpen, setIsExcelPreviewOpen] = useState(false);
  const [excelParsedItems, setExcelParsedItems] = useState<Partial<Item>[]>([]);
  const [isImportingExcel, setIsImportingExcel] = useState(false);

  // Dragging state
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);

  // Planta ativa
  const currentPlan = floorPlans.find((p) => p.id === activePlanId) || floorPlans[0];

  useEffect(() => {
    if (floorPlans.length > 0 && !activePlanId) {
      setActivePlanId(floorPlans[0].id);
    }
  }, [floorPlans, activePlanId]);

  // Itens mapeados nesta planta
  const itemsInCurrentPlan = items.filter((item) => {
    const planId = draftPositions[item.id] ? currentPlan?.id : item.floorPlanId;
    return planId === currentPlan?.id;
  });

  // Itens não mapeados em nenhuma planta
  const unmappedItems = items.filter((item) => !item.floorPlanId && !draftPositions[item.id]);

  // Itens filtrados para a pesquisa
  const filteredPlanItems = itemsInCurrentPlan.filter((item) => {
    return (
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.zone && item.zone.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Clique no mapa para posicionar o item selecionado (em modo de edição)
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !focusedItemId || !mapContainerRef.current) return;

    const rect = mapContainerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const percentX = parseFloat(((clickX / rect.width) * 100).toFixed(1));
    const percentY = parseFloat(((clickY / rect.height) * 100).toFixed(1));

    setDraftPositions((prev) => ({
      ...prev,
      [focusedItemId]: {
        x: Math.min(98, Math.max(2, percentX)),
        y: Math.min(98, Math.max(2, percentY)),
        zone: prev[focusedItemId]?.zone || items.find((i) => i.id === focusedItemId)?.zone,
      },
    }));
  };

  // Guardar posições alteradas no servidor
  const handleSavePositions = async () => {
    try {
      setIsSavingPositions(true);
      const updates = Object.entries(draftPositions).map(([itemId, pos]) => ({
        itemId,
        floorPlanId: currentPlan.id,
        positionX: pos.x,
        positionY: pos.y,
        zone: pos.zone,
      }));

      const res = await fetch('/api/items/batch-positions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });

      const data = await res.json();
      if (data.success) {
        setDraftPositions({});
        setIsEditMode(false);
        await onRefreshData();
      } else {
        alert(data.error || 'Erro ao guardar posições.');
      }
    } catch (err) {
      console.error('Erro ao guardar posições:', err);
    } finally {
      setIsSavingPositions(false);
    }
  };

  // Upload de Imagem de Nova Planta
  const handlePlanImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem da planta não deve exceder 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPlanImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim() || !newPlanImage) {
      alert('O nome e a imagem da planta são obrigatórios.');
      return;
    }

    try {
      setIsSavingPlan(true);
      const res = await fetch('/api/floor-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPlanName.trim(),
          description: newPlanDesc.trim(),
          imageUrl: newPlanImage,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsNewPlanModalOpen(false);
        setNewPlanName('');
        setNewPlanDesc('');
        setNewPlanImage('');
        await onRefreshData();
        setActivePlanId(data.data.id);
      } else {
        alert(data.error || 'Erro ao criar planta.');
      }
    } catch (err) {
      console.error('Erro ao criar planta:', err);
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleDeleteCurrentPlan = async () => {
    if (!currentPlan) return;
    if (confirm(`Tem a certeza que deseja eliminar a planta "${currentPlan.name}"? Os artigos passarão para não-mapeados.`)) {
      try {
        const res = await fetch(`/api/floor-plans/${currentPlan.id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          await onRefreshData();
          setActivePlanId(floorPlans[0]?.id || '');
        }
      } catch (err) {
        console.error('Erro ao eliminar planta:', err);
      }
    }
  };

  // Importar ficheiro Excel
  const handleExcelFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await parseExcelFile(file, floorPlans);
      setExcelParsedItems(parsed);
      setIsExcelPreviewOpen(true);
      e.target.value = '';
    } catch (err) {
      console.error('Erro ao ler Excel:', err);
      alert('Falha ao processar o ficheiro Excel. Verifique se o formato está correto.');
    }
  };

  const handleConfirmExcelImport = async () => {
    try {
      setIsImportingExcel(true);
      const res = await fetch('/api/items/import-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: excelParsedItems }),
      });

      const data = await res.json();
      if (data.success) {
        setIsExcelPreviewOpen(false);
        setExcelParsedItems([]);
        alert(`Importação concluída com sucesso! ${data.added} novos artigos adicionados, ${data.updated} atualizados.`);
        await onRefreshData();
      } else {
        alert(data.error || 'Erro ao importar artigos.');
      }
    } catch (err) {
      console.error('Erro ao importar Excel:', err);
    } finally {
      setIsImportingExcel(false);
    }
  };

  const focusedItem = items.find((i) => i.id === focusedItemId);

  return (
    <div className="space-y-6">
      {/* 1. Barra de Topo: Seletor de Planta & Ações Excel */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Seletor de Plantas */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {floorPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => {
                  setActivePlanId(plan.id);
                  setFocusedItemId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                  activePlanId === plan.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                <span>{plan.name}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsNewPlanModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar Planta</span>
          </button>
        </div>

        {/* Ações Excel e Modo de Edição */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Botão Modelo Excel */}
          <button
            onClick={() => generateTemplateExcel(floorPlans)}
            title="Descarregar ficheiro modelo Excel para preencher"
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium flex items-center gap-1 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Modelo Excel</span>
          </button>

          {/* Botão Importar Excel */}
          <label className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition">
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Importar Excel</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleExcelFileSelect}
              className="hidden"
            />
          </label>

          {/* Botão Exportar Excel */}
          <button
            onClick={() => exportItemsToExcel(items, floorPlans)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span className="hidden sm:inline">Exportar Excel</span>
          </button>

          {/* Alternar Modo de Posicionamento / Gravar */}
          {isEditMode ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSavePositions}
                disabled={isSavingPositions}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingPositions ? 'A guardar...' : 'Guardar Posições'}</span>
              </button>
              <button
                onClick={() => {
                  setDraftPositions({});
                  setIsEditMode(false);
                }}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl text-xs"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditMode(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
            >
              <Move className="w-4 h-4 text-purple-200" />
              <span>Configurar Posições</span>
            </button>
          )}

          {currentPlan && floorPlans.length > 1 && (
            <button
              onClick={handleDeleteCurrentPlan}
              title="Eliminar esta planta"
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Banner Informativo em Modo Edição */}
      {isEditMode && (
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-purple-900 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <Move className="w-5 h-5 text-purple-600 shrink-0" />
            <div>
              <p className="font-bold">Modo de Configuração Visual Ativo:</p>
              <p className="text-purple-700">
                {focusedItemId ? (
                  <>
                    Clique em qualquer ponto da planta para posicionar a peça <strong>{focusedItem?.name}</strong>.
                  </>
                ) : (
                  <>
                    Selecione uma peça na lista lateral e clique no mapa para definir a sua posição exata.
                  </>
                )}
              </p>
            </div>
          </div>
          {Object.keys(draftPositions).length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-purple-200 text-purple-900 font-bold font-mono">
              {Object.keys(draftPositions).length} peça(s) alterada(s)
            </span>
          )}
        </div>
      )}

      {/* 2. ÁREA PRINCIPAL: MAPA INTERATIVO + PAINEL LATERAL */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* MAPA DA PLANTA (3 Colunas em telas grandes) */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 overflow-hidden">
          <div className="flex items-center justify-between mb-3 px-1">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>{currentPlan?.name || 'Planta do Armazém'}</span>
              </h3>
              {currentPlan?.description && (
                <p className="text-xs text-slate-500 mt-0.5">{currentPlan.description}</p>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span> Máquinas ({itemsInCurrentPlan.filter(i => i.type === 'EQUIPMENT').length})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Consumíveis ({itemsInCurrentPlan.filter(i => i.type === 'CONSUMABLE').length})
              </span>
            </div>
          </div>

          {/* Contentor Interativo da Imagem da Planta */}
          <div
            ref={mapContainerRef}
            onClick={handleMapClick}
            className={`relative w-full aspect-[3/2] rounded-xl overflow-hidden border-2 transition select-none ${
              isEditMode ? 'cursor-crosshair border-purple-500/60 ring-2 ring-purple-500/20' : 'border-slate-200'
            }`}
          >
            {/* Imagem da Planta de Fundo */}
            {currentPlan?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentPlan.imageUrl}
                alt={currentPlan.name}
                className="w-full h-full object-cover pointer-events-none"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                <Layers className="w-12 h-12 stroke-[1.5] mb-2" />
                <p className="text-xs">Nenhuma imagem carregada para esta planta.</p>
              </div>
            )}

            {/* PINOS / MARCADORES DOS ITENS NA PLANTA */}
            {itemsInCurrentPlan.map((item) => {
              const draftPos = draftPositions[item.id];
              const posX = draftPos ? draftPos.x : item.positionX ?? 50;
              const posY = draftPos ? draftPos.y : item.positionY ?? 50;
              const isFocused = focusedItemId === item.id;
              const isLowStock = item.type === 'CONSUMABLE' && item.quantity <= (item.minQuantity || 1);

              return (
                <div
                  key={item.id}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedItemId(item.id);
                  }}
                  className={`absolute z-20 group cursor-pointer transition-all duration-200 ${
                    isFocused ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                >
                  {/* Ponto / Pino Visual */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 transition ${
                      item.type === 'EQUIPMENT'
                        ? isFocused
                          ? 'bg-purple-700 border-white text-white ring-4 ring-purple-600/40'
                          : 'bg-purple-600 border-white text-white'
                        : isLowStock
                        ? 'bg-red-600 border-white text-white ring-4 ring-red-500/40 animate-pulse'
                        : isFocused
                        ? 'bg-blue-700 border-white text-white ring-4 ring-blue-600/40'
                        : 'bg-blue-600 border-white text-white'
                    }`}
                  >
                    {item.type === 'EQUIPMENT' ? (
                      <Cpu className="w-4 h-4" />
                    ) : (
                      <Package className="w-4 h-4" />
                    )}
                  </div>

                  {/* Etiqueta Flutuante do Código */}
                  <div className="absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900/90 text-white text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shadow pointer-events-none border border-slate-700 backdrop-blur-sm">
                    {item.code}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
            <span>Dica: Clique em qualquer pino para abrir a ficha rápida da peça/máquina.</span>
            <span>Resolução adaptável ao ecrã</span>
          </p>
        </div>

        {/* PAINEL LATERAL: DETALHES DA PEÇA SELECIONADA & LISTA DE ITENS (1 Coluna) */}
        <div className="space-y-4">
          {/* Card da Peça Focada / Selecionada */}
          {focusedItem ? (
            <div className="bg-white rounded-2xl border-2 border-blue-500/40 p-4 shadow-md space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Posição Selecionada
                </span>
                <button
                  onClick={() => setFocusedItemId(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {focusedItem.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={focusedItem.imageUrl}
                    alt={focusedItem.name}
                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                    {focusedItem.type === 'EQUIPMENT' ? <Cpu className="w-6 h-6" /> : <Package className="w-6 h-6" />}
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {focusedItem.code}
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs leading-snug line-clamp-2 mt-0.5">
                    {focusedItem.name}
                  </h4>
                  <p className="text-[10px] text-slate-500">{focusedItem.category}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Localização / Zona:</span>
                  <strong className="text-slate-800">{focusedItem.zone || 'Sem zona definida'}</strong>
                </div>
                {focusedItem.type === 'EQUIPMENT' ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Custo Aquisição:</span>
                      <strong className="text-slate-800 font-mono">{focusedItem.costPrice.toFixed(2)} €</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Amortização:</span>
                      <strong className="text-purple-700">2 Anos (24M)</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Stock Atual:</span>
                      <strong className="text-blue-700 font-mono">{focusedItem.quantity} {focusedItem.unit}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">PVP:</span>
                      <strong className="text-slate-800 font-mono">{focusedItem.salePrice.toFixed(2)} €</strong>
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => onShowQrCode(focusedItem)}
                  className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>QR Code</span>
                </button>
                <button
                  onClick={() => onEditItem(focusedItem)}
                  className="py-1.5 px-3 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-4 text-center text-xs text-slate-500">
              <Info className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
              <span>Clique em qualquer pino na planta para consultar os dados da peça.</span>
            </div>
          )}

          {/* Lista de Peças e Pesquisa */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Localizar peça na planta..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
              {filteredPlanItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setFocusedItemId(item.id)}
                  className={`p-2.5 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                    focusedItemId === item.id
                      ? 'border-blue-500 bg-blue-50/60 font-semibold'
                      : 'border-slate-100 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      item.type === 'EQUIPMENT' ? 'bg-purple-600' : 'bg-blue-600'
                    }`} />
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-1">
                    {item.code}
                  </span>
                </div>
              ))}

              {filteredPlanItems.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-4">Nenhum artigo encontrado nesta planta.</p>
              )}
            </div>

            {/* Peças Não Mapeadas */}
            {unmappedItems.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1 mb-2">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {unmappedItems.length} Peça(s) Sem Posição no Mapa:
                </span>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {unmappedItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setFocusedItemId(item.id);
                        if (!isEditMode) setIsEditMode(true);
                      }}
                      className="p-2 rounded-lg bg-amber-50/60 border border-amber-200 text-xs flex items-center justify-between cursor-pointer hover:bg-amber-100 transition"
                    >
                      <span className="truncate text-amber-950 font-medium">{item.name}</span>
                      <span className="text-[10px] text-amber-800 font-bold shrink-0">+ Posicionar</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL 1: ADICIONAR NOVA PLANTA */}
      {isNewPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-base">Adicionar Nova Planta / Mapa</h3>
              </div>
              <button
                onClick={() => setIsNewPlanModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome da Planta / Localização *
                </label>
                <input
                  type="text"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  placeholder="Ex: Armazém Setúbal, Estaleiro Obra Norte, Loja..."
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descrição (Opcional)
                </label>
                <input
                  type="text"
                  value={newPlanDesc}
                  onChange={(e) => setNewPlanDesc(e.target.value)}
                  placeholder="Ex: Corredores principais, secção de ferramentas elétricas..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Imagem da Planta (Upload JPG/PNG ou URL) *
                </label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPlanImage}
                      onChange={(e) => setNewPlanImage(e.target.value)}
                      placeholder="Cole URL ou faça upload da imagem"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1 transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Ficheiro</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePlanImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {newPlanImage && (
                    <div className="w-full aspect-[3/2] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={newPlanImage}
                        alt="Preview da Planta"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPlanModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingPlan}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  {isSavingPlan ? 'A criar...' : 'Guardar Planta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PRÉ-VISUALIZAÇÃO DA IMPORTAÇÃO EXCEL */}
      {isExcelPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-base leading-tight">Importação de Inventário Excel</h3>
                  <p className="text-xs text-slate-400">Pré-visualização dos artigos e posições extraídas</p>
                </div>
              </div>
              <button
                onClick={() => setIsExcelPreviewOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-700">
                  Total de artigos encontrados no ficheiro: <strong>{excelParsedItems.length}</strong>
                </span>
                <span className="text-emerald-700 font-semibold">
                  {excelParsedItems.filter((i) => i.positionX !== undefined).length} com coordenadas de planta
                </span>
              </div>

              {/* Tabela de Preview */}
              <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs bg-white">
                  <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Código</th>
                      <th className="py-2 px-3">Tipo</th>
                      <th className="py-2 px-3">Nome</th>
                      <th className="py-2 px-3">Categoria</th>
                      <th className="py-2 px-3 text-right">Qtd</th>
                      <th className="py-2 px-3 text-right">Custo (€)</th>
                      <th className="py-2 px-3">Zona / Coordenadas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {excelParsedItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-800">{item.code}</td>
                        <td className="py-1.5 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            item.type === 'EQUIPMENT' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {item.type === 'EQUIPMENT' ? 'Equip.' : 'Consum.'}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 font-medium text-slate-800">{item.name}</td>
                        <td className="py-1.5 px-3 text-slate-500">{item.category}</td>
                        <td className="py-1.5 px-3 text-right font-mono">{item.quantity} {item.unit}</td>
                        <td className="py-1.5 px-3 text-right font-mono font-semibold">{item.costPrice?.toFixed(2)} €</td>
                        <td className="py-1.5 px-3 text-slate-600">
                          {item.zone ? item.zone : item.positionX !== undefined ? `X:${item.positionX}% Y:${item.positionY}%` : 'Sem posição'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsExcelPreviewOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmExcelImport}
                  disabled={isImportingExcel}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  {isImportingExcel ? 'A importar...' : `Confirmar e Importar ${excelParsedItems.length} Artigos`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
