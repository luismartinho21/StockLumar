'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  QrCode, 
  Printer, 
  Edit, 
  Trash2, 
  Cpu, 
  Package, 
  Layers, 
  Filter,
  ExternalLink,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { Item, ItemType } from '@/types';
import { exportItemLabelPdf } from '@/lib/pdf-export';

interface ItemListProps {
  items: Item[];
  onOpenCreateModal: () => void;
  onEditItem: (item: Item) => void;
  onDeleteItem: (id: string) => Promise<void>;
  onShowQrCode: (item: Item) => void;
  initialSearch?: string;
}

export default function ItemList({
  items,
  onOpenCreateModal,
  onEditItem,
  onDeleteItem,
  onShowQrCode,
  initialSearch = '',
}: ItemListProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedType, setSelectedType] = useState<'ALL' | ItemType>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [printingId, setPrintingId] = useState<string | null>(null);

  const categories = Array.from(new Set(items.map((i) => i.category || 'Geral'))).filter(Boolean);

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = selectedType === 'ALL' || item.type === selectedType;
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  const handlePrintLabel = async (item: Item) => {
    try {
      setPrintingId(item.id);
      await exportItemLabelPdf(item);
    } catch (err) {
      console.error('Erro ao imprimir etiqueta:', err);
    } finally {
      setPrintingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar com Ações e Pesquisa */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Barra de Pesquisa */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar por código (ex: EQP-001), título, descrição ou nº série..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              Limpar
            </button>
          )}
        </div>

        {/* Filtros de Tipo */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedType === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({items.length})
            </button>
            <button
              onClick={() => setSelectedType('EQUIPMENT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedType === 'EQUIPMENT'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" /> Máquinas ({items.filter((i) => i.type === 'EQUIPMENT').length})
            </button>
            <button
              onClick={() => setSelectedType('CONSUMABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedType === 'CONSUMABLE'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-3.5 h-3.5" /> Consumíveis ({items.filter((i) => i.type === 'CONSUMABLE').length})
            </button>
          </div>

          {/* Filtro de Categoria */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Todas as Categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Botão Adicionar Artigo */}
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Artigo / Máquina</span>
          </button>
        </div>
      </div>

      {/* Grelha de Artigos */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Nenhum artigo encontrado</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Não foram encontrados artigos ou equipamentos correspondentes à pesquisa.
          </p>
          <button
            onClick={onOpenCreateModal}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
          >
            <Plus className="w-4 h-4" /> Criar Novo Artigo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
            >
              {/* Topo da Imagem e Badges */}
              <div className="relative h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    {item.type === 'EQUIPMENT' ? (
                      <Cpu className="w-12 h-12 stroke-[1.5]" />
                    ) : (
                      <Package className="w-12 h-12 stroke-[1.5]" />
                    )}
                    <span className="text-[11px] mt-1 font-mono font-bold">{item.code}</span>
                  </div>
                )}

                {/* Badge do Tipo */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-sm ${
                      item.type === 'EQUIPMENT'
                        ? 'bg-purple-900/90 text-purple-200 border border-purple-500/30'
                        : 'bg-blue-900/90 text-blue-200 border border-blue-500/30'
                    }`}
                  >
                    {item.type === 'EQUIPMENT' ? 'Máquina / Equip.' : 'Consumível'}
                  </span>
                  <span className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-900/90 text-white shadow-sm border border-slate-700">
                    {item.code}
                  </span>
                </div>

                {/* Botão QR Code sobre a foto */}
                <button
                  onClick={() => onShowQrCode(item)}
                  title="Ver QR Code & Etiqueta"
                  className="absolute bottom-3 right-3 p-2 bg-white/95 hover:bg-white text-slate-900 rounded-xl shadow-lg border border-slate-200 flex items-center gap-1 text-xs font-semibold transition hover:scale-105"
                >
                  <QrCode className="w-4 h-4 text-blue-600" />
                  <span>QR Code</span>
                </button>
              </div>

              {/* Informações Centrais */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                    {item.category}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                    {item.name}
                  </h4>
                  {item.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Dados Específicos de Máquina vs Consumível */}
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                  {item.type === 'EQUIPMENT' ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Custo Aquisição:</span>
                        <span className="font-mono font-bold text-slate-800">
                          {item.costPrice.toFixed(2)} €
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Ciclo Amortização:</span>
                        <span className="font-medium text-purple-700">
                          {item.targetAmortizationMonths || 24} Meses (2 Anos)
                        </span>
                      </div>
                      {item.defaultAmortizationRate ? (
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-400">Quota p/ Orçamento:</span>
                          <span className="font-mono font-semibold text-purple-900">
                            {item.defaultAmortizationRate.toFixed(2)} €
                          </span>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Stock Disponível:</span>
                        <span className={`font-mono font-bold ${
                          item.quantity <= (item.minQuantity || 1)
                            ? 'text-red-600'
                            : 'text-slate-800'
                        }`}>
                          {item.quantity} {item.unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Preço de Venda:</span>
                        <span className="font-mono font-bold text-emerald-700">
                          {item.salePrice.toFixed(2)} € / {item.unit}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Rodapé de Ações */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handlePrintLabel(item)}
                    disabled={printingId === item.id}
                    title="Imprimir Etiqueta Industrial"
                    className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{printingId === item.id ? 'A gerar...' : 'Etiqueta'}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditItem(item)}
                      title="Editar Artigo"
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Tem a certeza que deseja eliminar o artigo "${item.name}"?`)) {
                          onDeleteItem(item.id);
                        }
                      }}
                      title="Eliminar Artigo"
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
