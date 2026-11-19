'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  FileText, 
  Download, 
  Edit, 
  Trash2, 
  Cpu, 
  Calendar, 
  User, 
  Building2,
  CheckCircle2,
  Clock,
  Printer
} from 'lucide-react';
import { Budget, BudgetStatus } from '@/types';
import { exportBudgetToPdf } from '@/lib/pdf-export';

interface BudgetListProps {
  budgets: Budget[];
  onOpenCreateModal: () => void;
  onEditBudget: (budget: Budget) => void;
  onDeleteBudget: (id: string) => Promise<void>;
}

export default function BudgetList({
  budgets,
  onOpenCreateModal,
  onEditBudget,
  onDeleteBudget,
}: BudgetListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BudgetStatus>('ALL');
  const [exportingId, setExportingId] = useState<string | null>(null);

  const filteredBudgets = budgets.filter((b) => {
    const matchesSearch =
      b.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.clientNif && b.clientNif.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportPdf = async (budget: Budget) => {
    try {
      setExportingId(budget.id);
      await exportBudgetToPdf(budget);
    } catch (err) {
      console.error('Erro ao exportar PDF:', err);
    } finally {
      setExportingId(null);
    }
  };

  const getStatusBadge = (status: BudgetStatus) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Concluído
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <CheckCircle2 className="w-3 h-3 text-blue-600" /> Aprovado (Amortiza)
          </span>
        );
      case 'DRAFT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" /> Rascunho
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            Cancelado
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      {/* Barra de Filtros e Novo Orçamento */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Barra de Pesquisa */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar por nº (ex: ORC-2026-001), cliente, obra..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
          />
        </div>

        {/* Filtros de Estado */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({budgets.length})
            </button>
            <button
              onClick={() => setStatusFilter('APPROVED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'APPROVED'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aprovados
            </button>
            <button
              onClick={() => setStatusFilter('COMPLETED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'COMPLETED'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Concluídos
            </button>
            <button
              onClick={() => setStatusFilter('DRAFT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'DRAFT'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rascunhos
            </button>
          </div>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Emitir Orçamento</span>
          </button>
        </div>
      </div>

      {/* Lista de Orçamentos */}
      {filteredBudgets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Nenhum orçamento encontrado</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Não há orçamentos correspondentes aos critérios de pesquisa.
          </p>
          <button
            onClick={onOpenCreateModal}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
          >
            <Plus className="w-4 h-4" /> Criar Orçamento
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBudgets.map((b) => {
            const totalAmort = (b.equipments || []).reduce(
              (acc, curr) => acc + curr.daysOrUsage * curr.amortizationRate,
              0
            );

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Dados Principais */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-slate-900 text-white">
                      {b.code}
                    </span>
                    {getStatusBadge(b.status)}
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {b.date} (Válido até {b.validUntil})
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{b.title}</h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5 font-medium text-slate-700">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      {b.clientName}
                    </span>
                    {b.clientNif && <span>NIF: {b.clientNif}</span>}
                    {b.clientPhone && <span>Tel: {b.clientPhone}</span>}
                  </div>

                  {/* Badges de Equipamentos Mobilizados e Amortização Gerada */}
                  {b.equipments && b.equipments.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] text-purple-900 font-semibold flex items-center gap-1">
                        <Cpu className="w-3.5 h-3.5 text-purple-700" />
                        Máquinas ({b.equipments.length}):
                      </span>
                      {b.equipments.map((eq, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200 text-purple-800 text-[11px]"
                        >
                          {eq.code} ({eq.daysOrUsage * eq.amortizationRate}€ amortiz.)
                        </span>
                      ))}
                      <span className="text-[11px] font-bold text-purple-700 font-mono">
                        [Total Amortizado: {totalAmort.toFixed(2)} €]
                      </span>
                    </div>
                  )}
                </div>

                {/* Valores Financeiros e Ações */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between lg:justify-end gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block">Total c/ IVA ({b.taxRate}%):</span>
                    <span className="text-2xl font-bold font-mono text-slate-900 block">
                      {b.totalAmount.toFixed(2)} €
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Subtotal: {b.subtotal.toFixed(2)} €
                    </span>
                  </div>

                  {/* Botões de Ação */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExportPdf(b)}
                      disabled={exportingId === b.id}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{exportingId === b.id ? 'A gerar...' : 'Exportar PDF'}</span>
                    </button>

                    <button
                      onClick={() => onEditBudget(b)}
                      title="Editar Orçamento"
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(`Eliminar o orçamento ${b.code}?`)) {
                          onDeleteBudget(b.id);
                        }
                      }}
                      title="Eliminar Orçamento"
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
