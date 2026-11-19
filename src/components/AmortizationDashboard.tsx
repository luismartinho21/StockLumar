'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Euro, 
  ChevronDown, 
  ChevronUp, 
  Calendar,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';
import { EquipmentAmortization } from '@/types';

interface AmortizationDashboardProps {
  machines: EquipmentAmortization[];
  summary: {
    totalEquipmentInvestment: number;
    totalAmortized: number;
    totalRemaining: number;
    totalProfitGenerated: number;
    overallPercentage: number;
    totalMachines: number;
    fullyAmortizedCount: number;
    onTrackCount: number;
    inRiskCount: number;
  };
  onSelectBudget?: (budgetId: string) => void;
}

export default function AmortizationDashboard({
  machines,
  summary,
  onSelectBudget,
}: AmortizationDashboardProps) {
  const [expandedMachineId, setExpandedMachineId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'PAID' | 'ON_TRACK' | 'AT_RISK'>('ALL');

  const toggleExpand = (id: string) => {
    setExpandedMachineId(prev => prev === id ? null : id);
  };

  const filteredMachines = machines.filter(m => {
    if (filter === 'PAID') return m.isFullyAmortized;
    if (filter === 'ON_TRACK') return !m.isFullyAmortized && m.isOnTrack;
    if (filter === 'AT_RISK') return !m.isFullyAmortized && !m.isOnTrack;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header do Painel do Dono */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-indigo-900/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Painel de Rentabilidade & Retorno de Investimento (ROI)</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Amortização de Máquinas & Equipamentos (Ciclo 2 Anos)
            </h2>
            <p className="text-slate-300 text-xs mt-1 max-w-2xl">
              Monitore se cada máquina está a pagar-se no prazo de 24 meses através das quotas diluídas nos orçamentos adjudicados.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/10 text-right">
            <span className="text-[11px] text-indigo-200 block">Amortização Global da Frota</span>
            <div className="flex items-baseline justify-end gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">{summary.overallPercentage}%</span>
              <span className="text-xs text-indigo-200">amortizado</span>
            </div>
            <div className="w-36 bg-slate-800 rounded-full h-2 mt-1.5 overflow-hidden">
              <div 
                className="bg-emerald-400 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, summary.overallPercentage)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPIs em Cartões */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-indigo-800/40">
          <div className="bg-white/5 rounded-xl p-3 border border-white/5">
            <span className="text-indigo-200 text-xs flex items-center gap-1.5">
              <Euro className="w-3.5 h-3.5" /> Investimento Total
            </span>
            <span className="text-xl font-bold font-mono text-white mt-1 block">
              {summary.totalEquipmentInvestment.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} €
            </span>
            <span className="text-[10px] text-slate-400">{summary.totalMachines} equipamentos ativos</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5">
            <span className="text-emerald-300 text-xs flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Total Já Amortizado
            </span>
            <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
              {summary.totalAmortized.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} €
            </span>
            <span className="text-[10px] text-emerald-300/70">Recuperado em orçamentos</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5">
            <span className="text-amber-300 text-xs flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Falta Amortizar
            </span>
            <span className="text-xl font-bold font-mono text-amber-300 mt-1 block">
              {summary.totalRemaining.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} €
            </span>
            <span className="text-[10px] text-amber-300/70">A cobrir nos próximos orçamentos</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5">
            <span className="text-purple-300 text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Lucro Pós-Amortização
            </span>
            <span className="text-xl font-bold font-mono text-purple-300 mt-1 block">
              +{summary.totalProfitGenerated.toLocaleString('pt-PT', { minimumFractionDigits: 2 })} €
            </span>
            <span className="text-[10px] text-purple-300/70">Margem líquida após pagar máquinas</span>
          </div>
        </div>
      </div>

      {/* 2. Filtros e Abas de Estado */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Todas ({machines.length})
          </button>
          <button
            onClick={() => setFilter('PAID')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              filter === 'PAID'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Pagas a 100% ({summary.fullyAmortizedCount})
          </button>
          <button
            onClick={() => setFilter('ON_TRACK')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              filter === 'ON_TRACK'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            No Ritmo dos 2 Anos ({summary.onTrackCount - summary.fullyAmortizedCount})
          </button>
          <button
            onClick={() => setFilter('AT_RISK')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              filter === 'AT_RISK'
                ? 'bg-amber-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Abaixo do Ritmo ({summary.inRiskCount})
          </button>
        </div>

        <span className="text-xs text-slate-500">
          A mostrar {filteredMachines.length} de {machines.length} máquinas
        </span>
      </div>

      {/* 3. Lista de Equipamentos com Barras de Progresso e Prazos */}
      <div className="space-y-4">
        {filteredMachines.map((m) => {
          const isExpanded = expandedMachineId === m.equipmentId;

          return (
            <div
              key={m.equipmentId}
              className={`bg-white rounded-2xl border transition shadow-sm overflow-hidden ${
                m.isFullyAmortized
                  ? 'border-emerald-200 ring-1 ring-emerald-500/10'
                  : m.isOnTrack
                  ? 'border-slate-200'
                  : 'border-amber-200 ring-1 ring-amber-500/10'
              }`}
            >
              {/* Card Header & Informação Principal */}
              <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Dados da Máquina e Foto */}
                <div className="flex items-center gap-4">
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.imageUrl}
                      alt={m.equipmentName}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0 font-mono font-bold text-sm">
                      {m.equipmentCode}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {m.equipmentCode}
                      </span>
                      <span className="text-xs text-slate-500">{m.category}</span>
                      {m.isFullyAmortized ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PAGO A 100%
                        </span>
                      ) : m.isOnTrack ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-100 text-blue-800">
                          <TrendingUp className="w-3 h-3 text-blue-600" /> No Ritmo (Meta 24M)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800">
                          <AlertTriangle className="w-3 h-3 text-amber-600" /> Alocar em + Orçamentos
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-slate-800 mt-1">{m.equipmentName}</h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Comprado em: <strong className="text-slate-700">{m.acquisitionDate}</strong>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Meta 2 Anos: <strong className="text-slate-700">{m.targetDeadline}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Decorrido: <strong className="text-slate-700">{m.monthsElapsed} de {m.targetMonths} meses</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Métricas Financeiras e Barra */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 lg:min-w-[420px]">
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-baseline text-xs mb-1.5">
                      <span className="text-slate-500 font-medium">Progresso de Amortização:</span>
                      <span className="font-mono font-bold text-sm text-slate-800">
                        {m.percentageAmortized}%
                      </span>
                    </div>

                    {/* Barra de Progresso com degradê inteligente */}
                    <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden p-0.5 border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          m.isFullyAmortized
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : m.isOnTrack
                            ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                            : 'bg-gradient-to-r from-amber-500 to-orange-400'
                        }`}
                        style={{ width: `${Math.min(100, m.percentageAmortized)}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                      <span>
                        Amortizado: <strong className="text-emerald-700 font-mono">{m.totalAmortized.toFixed(2)} €</strong>
                      </span>
                      <span>
                        Custo: <strong className="text-slate-700 font-mono">{m.acquisitionCost.toFixed(2)} €</strong>
                      </span>
                    </div>
                  </div>

                  {/* Saldo Restante ou Lucro */}
                  <div className="text-right shrink-0">
                    {m.isFullyAmortized ? (
                      <div>
                        <span className="text-[10px] text-emerald-600 uppercase font-semibold block">
                          Lucro Gerado
                        </span>
                        <span className="text-lg font-bold font-mono text-emerald-600 block">
                          +{m.profitGenerated.toFixed(2)} €
                        </span>
                        <span className="text-[10px] text-slate-400">Totalmente amortizada</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-[10px] text-amber-600 uppercase font-semibold block">
                          Falta Amortizar
                        </span>
                        <span className="text-lg font-bold font-mono text-slate-800 block">
                          {m.remainingToAmortize.toFixed(2)} €
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {m.daysRemaining > 0 ? `${m.daysRemaining} dias restantes` : 'Prazo de 2 anos excedido'}
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => toggleExpand(m.equipmentId)}
                      className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
                    >
                      <span>{isExpanded ? 'Ocultar Orçamentos' : `Ver Orçamentos (${m.usageHistory.length})`}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Accordion: Histórico de Utilização nos Orçamentos */}
              {isExpanded && (
                <div className="border-t border-slate-100 bg-slate-50/70 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                      <span>Orçamentos onde esta máquina amortizou valor</span>
                    </h4>
                    <span className="text-xs text-slate-500">
                      Média amortizada/mês: <strong>{m.monthlyAverageAmortized.toFixed(2)} €/mês</strong>
                    </span>
                  </div>

                  {m.usageHistory.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-2">
                      Esta máquina ainda não foi alocada em nenhum orçamento registado.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                        <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Nº Orçamento</th>
                            <th className="py-2.5 px-3">Obra / Título</th>
                            <th className="py-2.5 px-3">Cliente</th>
                            <th className="py-2.5 px-3">Data</th>
                            <th className="py-2.5 px-3">Estado</th>
                            <th className="py-2.5 px-3 text-right">Quota Amortizada</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {m.usageHistory.map((usage, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition">
                              <td className="py-2 px-3 font-mono font-semibold text-blue-600">
                                {usage.budgetCode}
                              </td>
                              <td className="py-2 px-3 font-medium text-slate-800">
                                {usage.budgetTitle}
                              </td>
                              <td className="py-2 px-3 text-slate-600">
                                {usage.clientName}
                              </td>
                              <td className="py-2 px-3 text-slate-500">
                                {usage.date}
                              </td>
                              <td className="py-2 px-3">
                                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                                  usage.status === 'COMPLETED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : usage.status === 'APPROVED'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {usage.status}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-800">
                                {usage.amount.toFixed(2)} €
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-50 font-semibold border-t border-slate-200">
                          <tr>
                            <td colSpan={5} className="py-2 px-3 text-right text-slate-600">
                              Total Amortizado nesta Máquina:
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">
                              {m.totalAmortized.toFixed(2)} €
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
