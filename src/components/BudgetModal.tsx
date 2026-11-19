'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, FileText, Cpu, Package, Calculator, AlertCircle } from 'lucide-react';
import { Budget, BudgetItem, BudgetEquipment, Item, BudgetStatus } from '@/types';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (budgetData: Partial<Budget>) => Promise<void>;
  initialData?: Budget | null;
  availableItems: Item[];
}

export default function BudgetModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  availableItems,
}: BudgetModalProps) {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientNif, setClientNif] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<BudgetStatus>('APPROVED');
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState<BudgetItem[]>([]);
  const [equipments, setEquipments] = useState<BudgetEquipment[]>([]);
  const [labourCost, setLabourCost] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [taxRate, setTaxRate] = useState('23');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const consumables = availableItems.filter((i) => i.type === 'CONSUMABLE');
  const availableEquipments = availableItems.filter((i) => i.type === 'EQUIPMENT');

  useEffect(() => {
    if (initialData) {
      setCode(initialData.code);
      setTitle(initialData.title);
      setClientName(initialData.clientName);
      setClientEmail(initialData.clientEmail || '');
      setClientPhone(initialData.clientPhone || '');
      setClientAddress(initialData.clientAddress || '');
      setClientNif(initialData.clientNif || '');
      setDate(initialData.date);
      setValidUntil(initialData.validUntil);
      setStatus(initialData.status);
      setNotes(initialData.notes || '');
      setItems(initialData.items || []);
      setEquipments(initialData.equipments || []);
      setLabourCost(String(initialData.labourCost || 0));
      setDiscount(String(initialData.discount || 0));
      setTaxRate(String(initialData.taxRate || 23));
    } else {
      setCode(`ORC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
      setTitle('');
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setClientAddress('');
      setClientNif('');
      setDate(new Date().toISOString().split('T')[0]);
      setValidUntil(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setStatus('APPROVED');
      setNotes('Validade de 30 dias. Pagamento: 50% adjudicação, 50% conclusão.');
      setItems([]);
      setEquipments([]);
      setLabourCost('0');
      setDiscount('0');
      setTaxRate('23');
    }
    setError(null);
  }, [initialData, isOpen]);

  // Adicionar Consumível
  const handleAddConsumable = (itemId: string) => {
    const item = availableItems.find((i) => i.id === itemId);
    if (!item) return;

    setItems((prev) => [
      ...prev,
      {
        id: `bi-${Date.now()}-${Math.random()}`,
        itemId: item.id,
        name: item.name,
        code: item.code,
        quantity: 1,
        unit: item.unit,
        unitPrice: item.salePrice || item.costPrice || 0,
        total: item.salePrice || item.costPrice || 0,
      },
    ]);
  };

  // Remover Consumível
  const handleRemoveConsumable = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Atualizar Consumível
  const handleUpdateConsumable = (index: number, field: 'quantity' | 'unitPrice', val: number) => {
    setItems((prev) => {
      const copy = [...prev];
      const target = { ...copy[index] };
      if (field === 'quantity') target.quantity = val;
      if (field === 'unitPrice') target.unitPrice = val;
      target.total = target.quantity * target.unitPrice;
      copy[index] = target;
      return copy;
    });
  };

  // Adicionar Equipamento
  const handleAddEquipment = (equipmentId: string) => {
    const eq = availableItems.find((i) => i.id === equipmentId);
    if (!eq) return;

    const defaultAmort = eq.defaultAmortizationRate || (eq.costPrice ? Math.round(eq.costPrice / 24) : 40);
    const clientPrice = eq.salePrice || defaultAmort * 1.3;

    setEquipments((prev) => [
      ...prev,
      {
        id: `be-${Date.now()}-${Math.random()}`,
        equipmentId: eq.id,
        name: eq.name,
        code: eq.code,
        daysOrUsage: 1,
        amortizationRate: defaultAmort,
        clientCharge: clientPrice,
        total: clientPrice,
      },
    ]);
  };

  // Remover Equipamento
  const handleRemoveEquipment = (index: number) => {
    setEquipments((prev) => prev.filter((_, i) => i !== index));
  };

  // Atualizar Equipamento
  const handleUpdateEquipment = (
    index: number,
    field: 'daysOrUsage' | 'amortizationRate' | 'clientCharge',
    val: number
  ) => {
    setEquipments((prev) => {
      const copy = [...prev];
      const target = { ...copy[index] };
      if (field === 'daysOrUsage') target.daysOrUsage = val;
      if (field === 'amortizationRate') target.amortizationRate = val;
      if (field === 'clientCharge') target.clientCharge = val;
      target.total = target.daysOrUsage * target.clientCharge;
      copy[index] = target;
      return copy;
    });
  };

  // Cálculos em tempo real
  const itemsSubtotal = items.reduce((acc, curr) => acc + curr.quantity * curr.unitPrice, 0);
  const equipmentsSubtotal = equipments.reduce((acc, curr) => acc + curr.daysOrUsage * curr.clientCharge, 0);
  const totalAmortizationGenerated = equipments.reduce(
    (acc, curr) => acc + curr.daysOrUsage * curr.amortizationRate,
    0
  );
  const grossSubtotal = itemsSubtotal + equipmentsSubtotal + (Number(labourCost) || 0);
  const netSubtotal = Math.max(0, grossSubtotal - (Number(discount) || 0));
  const taxAmount = (netSubtotal * (Number(taxRate) || 23)) / 100;
  const totalAmount = netSubtotal + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('O título do orçamento é obrigatório.');
      return;
    }
    if (!clientName.trim()) {
      setError('O nome do cliente é obrigatório.');
      return;
    }

    try {
      setIsLoading(true);
      await onSave({
        id: initialData?.id,
        code: code.trim(),
        title: title.trim(),
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        clientAddress: clientAddress.trim(),
        clientNif: clientNif.trim(),
        date,
        validUntil,
        status,
        items,
        equipments,
        labourCost: Number(labourCost) || 0,
        discount: Number(discount) || 0,
        taxRate: Number(taxRate) || 23,
        subtotal: netSubtotal,
        taxAmount,
        totalAmount,
        notes: notes.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Erro ao guardar orçamento.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl border border-slate-200 my-6">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 text-blue-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-lg leading-tight">
                {initialData ? `Editar Orçamento: ${initialData.code}` : 'Criar Novo Orçamento'}
              </h3>
              <p className="text-xs text-slate-400">
                Alocação de consumíveis e diluição de amortização de máquinas
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Dados Gerais do Orçamento */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nº Orçamento</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Título / Obra *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Instalação Elétrica Geral - Fábrica Norte"
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BudgetStatus)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
              >
                <option value="DRAFT">Rascunho (Pendente)</option>
                <option value="APPROVED">Aprovado (Amortiza)</option>
                <option value="COMPLETED">Concluído (Amortiza)</option>
                <option value="CANCELLED">Cancelado</option>
              </select>
            </div>
          </div>

          {/* Dados do Cliente */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span>Dados do Cliente</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nome do Cliente *</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Imobiliária Sol Lda"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">NIF do Cliente</label>
                <input
                  type="text"
                  value={clientNif}
                  onChange={(e) => setClientNif(e.target.value)}
                  placeholder="Ex: 509876543"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Telefone / Telemóvel</label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Ex: +351 912 345 678"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="cliente@empresa.pt"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Morada / Local da Obra</label>
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="Rua Central 100, Porto"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* SECÇÃO 1: MÁQUINAS E EQUIPAMENTOS COM AMORTIZAÇÃO */}
          <div className="border border-purple-200 bg-purple-50/40 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-purple-950">
                    Máquinas & Equipamentos Mobilizados (Amortização a 2 Anos)
                  </h4>
                  <p className="text-[11px] text-purple-700">
                    Cada equipamento alocado contribui diretamente para pagar o seu custo de aquisição nos 2 anos.
                  </p>
                </div>
              </div>

              {/* Seletor rápido de equipamento */}
              <div className="flex items-center gap-2">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddEquipment(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="px-3 py-1.5 bg-white border border-purple-300 text-purple-900 rounded-lg text-xs font-medium focus:ring-2 focus:ring-purple-500"
                >
                  <option value="" disabled>+ Adicionar Máquina...</option>
                  {availableEquipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.code} - {eq.name} (Custo: {eq.costPrice} €)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {equipments.length === 0 ? (
              <div className="bg-white/80 border border-purple-200 border-dashed rounded-lg p-4 text-center text-xs text-purple-800">
                Nenhum equipamento adicionado ainda. Selecione uma máquina acima para alocar e amortizar neste orçamento.
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold text-purple-900 px-2">
                  <span className="col-span-4">Equipamento / Máquina</span>
                  <span className="col-span-2 text-center">Dias / Utilizações</span>
                  <span className="col-span-3 text-right">Quota Amortiz. (€)</span>
                  <span className="col-span-2 text-right">Cobrado ao Cliente (€)</span>
                  <span className="col-span-1 text-center"></span>
                </div>

                {equipments.map((eq, index) => (
                  <div
                    key={eq.id || index}
                    className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-purple-200 text-xs shadow-sm"
                  >
                    <div className="col-span-4">
                      <span className="font-semibold text-slate-800 block truncate">{eq.name}</span>
                      <span className="text-[10px] font-mono text-purple-700">{eq.code}</span>
                    </div>

                    <div className="col-span-2 flex items-center justify-center">
                      <input
                        type="number"
                        min="1"
                        value={eq.daysOrUsage}
                        onChange={(e) => handleUpdateEquipment(index, 'daysOrUsage', Number(e.target.value) || 1)}
                        className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-xs"
                      />
                    </div>

                    <div className="col-span-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={eq.amortizationRate}
                          onChange={(e) => handleUpdateEquipment(index, 'amortizationRate', Number(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border border-purple-300 bg-purple-50 rounded text-right text-xs font-semibold text-purple-900"
                        />
                        <span className="text-purple-800 font-bold">€</span>
                      </div>
                      <span className="text-[9px] text-purple-600 block">
                        Total Amort.: {(eq.daysOrUsage * eq.amortizationRate).toFixed(2)} €
                      </span>
                    </div>

                    <div className="col-span-2 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={eq.clientCharge}
                          onChange={(e) => handleUpdateEquipment(index, 'clientCharge', Number(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border border-slate-300 rounded text-right text-xs font-semibold text-slate-800"
                        />
                        <span className="text-slate-600">€</span>
                      </div>
                    </div>

                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveEquipment(index)}
                        className="p-1 text-slate-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Subtotal de Amortização deste orçamento */}
                <div className="bg-purple-100/70 p-2.5 rounded-lg flex items-center justify-between text-xs font-semibold text-purple-950">
                  <span>Total Diluído para Amortização das Máquinas:</span>
                  <span className="text-sm font-bold text-purple-800 font-mono">
                    {totalAmortizationGenerated.toFixed(2)} €
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* SECÇÃO 2: MATERIAIS E CONSUMÍVEIS */}
          <div className="border border-blue-200 bg-blue-50/40 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-blue-950">Materiais & Consumíveis Alocados</h4>
                  <p className="text-[11px] text-blue-700">Artigos retirados do stock para a obra</p>
                </div>
              </div>

              {/* Seletor rápido de consumível */}
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddConsumable(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="px-3 py-1.5 bg-white border border-blue-300 text-blue-900 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>+ Adicionar Material de Stock...</option>
                {consumables.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} - {item.name} ({item.quantity} {item.unit} disp.)
                  </option>
                ))}
              </select>
            </div>

            {items.length === 0 ? (
              <div className="bg-white/80 border border-blue-200 border-dashed rounded-lg p-3 text-center text-xs text-blue-700">
                Nenhum material de stock adicionado.
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold text-blue-900 px-2">
                  <span className="col-span-5">Artigo</span>
                  <span className="col-span-2 text-center">Quantidade</span>
                  <span className="col-span-2 text-right">Preço Unit. (€)</span>
                  <span className="col-span-2 text-right">Total (€)</span>
                  <span className="col-span-1 text-center"></span>
                </div>

                {items.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-blue-200 text-xs shadow-sm"
                  >
                    <div className="col-span-5">
                      <span className="font-semibold text-slate-800 block truncate">{item.name}</span>
                      <span className="text-[10px] font-mono text-blue-600">{item.code}</span>
                    </div>

                    <div className="col-span-2 flex items-center justify-center gap-1">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateConsumable(index, 'quantity', Number(e.target.value) || 1)}
                        className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-xs"
                      />
                      <span className="text-[10px] text-slate-500">{item.unit}</span>
                    </div>

                    <div className="col-span-2 text-right">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateConsumable(index, 'unitPrice', Number(e.target.value) || 0)}
                        className="w-20 px-2 py-1 border border-slate-300 rounded text-right text-xs"
                      />
                    </div>

                    <div className="col-span-2 text-right font-semibold text-slate-800">
                      {(item.quantity * item.unitPrice).toFixed(2)} €
                    </div>

                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveConsumable(index)}
                        className="p-1 text-slate-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mão de Obra, Desconto e Totais */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mão de Obra (€)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={labourCost}
                  onChange={(e) => setLabourCost(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Desconto Comercial (€)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Taxa IVA (%)</label>
                <input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Notas / Observações</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Garantia, prazos de execução, condições de pagamento..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
            </div>

            {/* Painel Resumo Financeiro */}
            <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col justify-between shadow-md">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm border-b border-slate-800 pb-2">
                  <Calculator className="w-4 h-4" />
                  <span>Resumo do Orçamento</span>
                </div>

                <div className="flex justify-between text-xs text-slate-300">
                  <span>Materiais de Stock:</span>
                  <span className="font-mono">{itemsSubtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Equipamentos Mobilizados:</span>
                  <span className="font-mono">{equipmentsSubtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Mão de Obra:</span>
                  <span className="font-mono">{(Number(labourCost) || 0).toFixed(2)} €</span>
                </div>
                {Number(discount) > 0 && (
                  <div className="flex justify-between text-xs text-emerald-400">
                    <span>Desconto:</span>
                    <span className="font-mono">- {(Number(discount) || 0).toFixed(2)} €</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <span>Subtotal s/ IVA:</span>
                  <span className="font-mono">{netSubtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>IVA ({taxRate}%):</span>
                  <span className="font-mono">{taxAmount.toFixed(2)} €</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700 flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-200">TOTAL GERAL:</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {totalAmount.toFixed(2)} €
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-sm font-medium transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition shadow-sm"
            >
              {isLoading ? 'A guardar...' : initialData ? 'Guardar Alterações' : 'Emitir Orçamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
