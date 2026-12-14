'use client';

import React, { useState, useEffect } from 'react';
import { X, ArrowDownCircle, ArrowUpCircle, FolderKanban, AlertCircle, User, ShieldCheck } from 'lucide-react';
import { Item, Project, UserProfile, MovementType } from '@/types';

interface StockMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: Item | null;
  mode: MovementType; // 'ENTRY' (apenas Gestor) | 'EXIT' (Funcionário ou Gestor)
  projects: Project[];
  currentUser: UserProfile;
  onConfirm: (payload: {
    itemId: string;
    type: MovementType;
    quantity: number;
    projectId?: string;
    destination: string;
    notes?: string;
  }) => void;
}

export default function StockMovementModal({
  isOpen,
  onClose,
  item,
  mode,
  projects,
  currentUser,
  onConfirm,
}: StockMovementModalProps) {
  const [quantity, setQuantity] = useState('1');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [freeDestination, setFreeDestination] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeProjects = projects.filter((p) => p.status === 'ACTIVE');

  useEffect(() => {
    if (isOpen) {
      setQuantity('1');
      setSelectedProjectId(activeProjects.length > 0 && mode === 'EXIT' ? activeProjects[0].id : '');
      setFreeDestination('');
      setNotes('');
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, item?.id]);

  if (!isOpen || !item) return null;

  const isExit = mode === 'EXIT';
  const numQty = Number(quantity) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (numQty <= 0) {
      setError('A quantidade deve ser superior a 0.');
      return;
    }

    if (isExit && numQty > item.quantity) {
      setError(`Stock insuficiente! Disponível: ${item.quantity} ${item.unit}.`);
      return;
    }

    let finalDestination = freeDestination.trim();
    let finalProjectId: string | undefined = undefined;

    if (isExit) {
      if (selectedProjectId) {
        const prj = projects.find((p) => p.id === selectedProjectId);
        finalProjectId = selectedProjectId;
        finalDestination = prj ? `${prj.code} — ${prj.name}` : 'Projeto selecionado';
      } else {
        if (!finalDestination) {
          setError('Indique para onde foi usado o material (ou selecione um Projeto do Gestor).');
          return;
        }
      }
    } else {
      finalDestination = finalDestination || 'Entrada de Stock (Reposição Gestor)';
    }

    onConfirm({
      itemId: item.id,
      type: mode,
      quantity: numQty,
      projectId: finalProjectId,
      destination: finalDestination,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div
          className={`px-6 py-4 text-white flex items-center justify-between ${
            isExit ? 'bg-rose-700' : 'bg-emerald-700'
          }`}
        >
          <div className="flex items-center gap-3">
            {isExit ? (
              <ArrowUpCircle className="w-6 h-6 text-rose-200" />
            ) : (
              <ArrowDownCircle className="w-6 h-6 text-emerald-200" />
            )}
            <div>
              <h3 className="font-bold text-base leading-tight">
                {isExit ? 'Retirar / Remover Stock' : 'Adicionar Quantidade ao Stock'}
              </h3>
              <p className="text-xs text-white/80">
                {item.code} — {item.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-black/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Operador autenticado */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              {currentUser.role === 'ADMIN' ? (
                <ShieldCheck className="w-4 h-4 text-purple-600" />
              ) : (
                <User className="w-4 h-4 text-emerald-600" />
              )}
              <span className="text-slate-600">
                Operador: <strong className="text-slate-900">{currentUser.name}</strong>
              </span>
            </div>
            <span className="font-mono text-slate-500">
              Stock atual: <strong className="text-slate-900">{item.quantity} {item.unit}</strong>
            </span>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quantidade */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {isExit ? `Quantidade a Retirar (${item.unit}) *` : `Quantidade a Adicionar (${item.unit}) *`}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max={isExit ? item.quantity : undefined}
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-32 px-3 py-2.5 border border-slate-300 rounded-xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="text-xs text-slate-500">
                <div>
                  Novo stock:{' '}
                  <strong className={isExit ? 'text-rose-700' : 'text-emerald-700'}>
                    {isExit ? Math.max(0, item.quantity - numQty) : item.quantity + numQty} {item.unit}
                  </strong>
                </div>
                <div>
                  Valor estimado: <strong className="font-mono">{(numQty * (item.costPrice || 0)).toFixed(2)} €</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Se for SAÍDA: Escolher Projeto do Gestor OU Destino Livre */}
          {isExit ? (
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <FolderKanban className="w-4 h-4 text-blue-600" />
                <span>Para onde vai ser usado este material?</span>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Associar a um Projeto / Obra do Gestor (se existir):
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">— Sem Projeto (Apenas remover e indicar destino livre) —</option>
                  {activeProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name} ({p.clientName})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedProjectId && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Destino / Onde foi usado *
                  </label>
                  <input
                    type="text"
                    value={freeDestination}
                    onChange={(e) => setFreeDestination(e.target.value)}
                    placeholder="Ex: Manutenção carrinha, Reparação armazém, Cliente avulso..."
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Origem / Fornecedor (Opcional)
              </label>
              <input
                type="text"
                value={freeDestination}
                onChange={(e) => setFreeDestination(e.target.value)}
                placeholder="Ex: Compra Leroy Merlin, Fatura #1234, Devolução de obra..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
              />
            </div>
          )}

          {/* Notas adicionais */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Observações (Opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalhes adicionais..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-white rounded-xl text-xs font-bold shadow-sm transition ${
                isExit ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isExit ? 'Confirmar Retirada de Stock' : 'Confirmar Entrada de Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
