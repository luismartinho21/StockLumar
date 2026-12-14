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
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import { Item, ItemType, UserProfile, MovementType } from '@/types';
import { exportItemLabelPdf } from '@/lib/pdf-export';

interface ItemListProps {
  items: Item[];
  currentUser: UserProfile;
  onOpenCreateModal: () => void;
  onEditItem: (item: Item) => void;
  onDeleteItem: (id: string) => void;
  onShowQrCode: (item: Item) => void;
  onOpenMovement: (item: Item, mode: MovementType) => void;
  initialSearch?: string;
}

export default function ItemList({
  items,
  currentUser,
  onOpenCreateModal,
  onEditItem,
  onDeleteItem,
  onShowQrCode,
  onOpenMovement,
  initialSearch = '',
}: ItemListProps) {
  const isAdmin = currentUser.role === 'ADMIN';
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
      {/* Top Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar por código (ex: EQP-001), título, descrição ou nº série..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedType === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({items.length})
            </button>
            <button
              onClick={() => setSelectedType('EQUIPMENT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedType === 'EQUIPMENT' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" /> Máquinas
            </button>
            <button
              onClick={() => setSelectedType('CONSUMABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedType === 'CONSUMABLE' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-3.5 h-3.5" /> Consumíveis
            </button>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
          >
            <option value="ALL">Todas as Categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {isAdmin && (
            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Artigo / Máquina</span>
            </button>
          )}
        </div>
      </div>

      {/* Grelha de Artigos */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Nenhum artigo encontrado</h3>
          <p className="text-xs text-slate-500 mt-1">Tente outro termo de pesquisa ou limpe os filtros.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
            >
              {/* Imagem */}
              <div className="relative h-40 bg-slate-100 overflow-hidden flex items-center justify-center">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    {item.type === 'EQUIPMENT' ? <Cpu className="w-10 h-10" /> : <Package className="w-10 h-10" />}
                    <span className="text-[11px] mt-1 font-mono font-bold">{item.code}</span>
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                      item.type === 'EQUIPMENT' ? 'bg-purple-900/90 text-purple-200' : 'bg-blue-900/90 text-blue-200'
                    }`}
                  >
                    {item.type === 'EQUIPMENT' ? 'Máquina' : 'Consumível'}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-slate-900/90 text-white">
                    {item.code}
                  </span>
                </div>

                <button
                  onClick={() => onShowQrCode(item)}
                  className="absolute bottom-2.5 right-2.5 p-1.5 bg-white/95 hover:bg-white text-slate-900 rounded-lg shadow border border-slate-200 flex items-center gap-1 text-[11px] font-semibold"
                >
                  <QrCode className="w-3.5 h-3.5 text-blue-600" />
                  <span>QR</span>
                </button>
              </div>

              {/* Conteúdo */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-medium text-slate-400 block">{item.category}</span>
                  <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{item.name}</h4>
                  {item.zone && (
                    <span className="text-[11px] text-blue-700 font-medium block mt-0.5">📍 {item.zone}</span>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Stock Atual:</span>
                    <span
                      className={`font-mono font-bold ${
                        item.quantity <= (item.minQuantity || 1) ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Custo Unit.:</span>
                    <span className="font-mono font-semibold text-slate-700">{item.costPrice.toFixed(2)} €</span>
                  </div>
                </div>

                {/* Botões de Movimentação (Funcionário retira / Gestor adiciona) */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => onOpenMovement(item, 'EXIT')}
                    disabled={item.quantity <= 0}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    <span>Retirar Stock</span>
                  </button>

                  {isAdmin ? (
                    <button
                      onClick={() => onOpenMovement(item, 'ENTRY')}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                    >
                      <ArrowDownCircle className="w-3.5 h-3.5" />
                      <span>+ Entrada</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePrintLabel(item)}
                      disabled={printingId === item.id}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Etiqueta</span>
                    </button>
                  )}
                </div>

                {/* Ações de Gestor */}
                {isAdmin && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => handlePrintLabel(item)}
                      disabled={printingId === item.id}
                      className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{printingId === item.id ? 'A gerar...' : 'Etiqueta PDF'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditItem(item)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Eliminar "${item.name}"?`)) onDeleteItem(item.id);
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
