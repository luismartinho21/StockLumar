'use client';

import React, { useState, useEffect } from 'react';
import { X, Upload, Cpu, Package, Image as ImageIcon, Calendar, AlertTriangle, MapPin } from 'lucide-react';
import { Item, ItemType, ItemStatus, FloorPlan } from '@/types';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: Partial<Item>) => Promise<void>;
  initialData?: Item | null;
  floorPlans?: FloorPlan[];
}

export default function ItemModal({ isOpen, onClose, onSave, initialData, floorPlans = [] }: ItemModalProps) {
  const [type, setType] = useState<ItemType>('EQUIPMENT');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [minQuantity, setMinQuantity] = useState('1');
  const [unit, setUnit] = useState('un');
  const [costPrice, setCostPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');

  // Localização física na planta
  const [floorPlanId, setFloorPlanId] = useState('');
  const [zone, setZone] = useState('');

  // Específico para Equipamento
  const [acquisitionDate, setAcquisitionDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetAmortizationMonths, setTargetAmortizationMonths] = useState('24');
  const [defaultAmortizationRate, setDefaultAmortizationRate] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [status, setStatus] = useState<ItemStatus>('ACTIVE');
  const [maintenanceNotes, setMaintenanceNotes] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setCode(initialData.code);
      setName(initialData.name);
      setDescription(initialData.description || '');
      setCategory(initialData.category || '');
      setImageUrl(initialData.imageUrl || '');
      setQuantity(String(initialData.quantity));
      setMinQuantity(String(initialData.minQuantity || 1));
      setUnit(initialData.unit || 'un');
      setCostPrice(String(initialData.costPrice || 0));
      setSalePrice(String(initialData.salePrice || 0));
      setFloorPlanId(initialData.floorPlanId || '');
      setZone(initialData.zone || '');
      setAcquisitionDate(initialData.acquisitionDate || new Date().toISOString().split('T')[0]);
      setTargetAmortizationMonths(String(initialData.targetAmortizationMonths || 24));
      setDefaultAmortizationRate(String(initialData.defaultAmortizationRate || ''));
      setSerialNumber(initialData.serialNumber || '');
      setStatus(initialData.status || 'ACTIVE');
      setMaintenanceNotes(initialData.maintenanceNotes || '');
    } else {
      setType('EQUIPMENT');
      setCode(`EQP-${Math.floor(100 + Math.random() * 900)}`);
      setName('');
      setDescription('');
      setCategory('Ferramentas Pesadas');
      setImageUrl('');
      setQuantity('1');
      setMinQuantity('1');
      setUnit('un');
      setCostPrice('');
      setSalePrice('');
      setFloorPlanId(floorPlans[0]?.id || '');
      setZone('');
      setAcquisitionDate(new Date().toISOString().split('T')[0]);
      setTargetAmortizationMonths('24');
      setDefaultAmortizationRate('');
      setSerialNumber('');
      setStatus('ACTIVE');
      setMaintenanceNotes('');
    }
    setError(null);
  }, [initialData, isOpen, floorPlans]);

  const handleTypeChange = (newType: ItemType) => {
    setType(newType);
    if (!initialData) {
      const prefix = newType === 'EQUIPMENT' ? 'EQP' : 'ART';
      setCode(`${prefix}-${Math.floor(100 + Math.random() * 900)}`);
      if (newType === 'CONSUMABLE') {
        setCategory('Material Elétrico');
        setQuantity('10');
      } else {
        setCategory('Ferramentas Pesadas');
        setQuantity('1');
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        setError('A imagem não deve exceder 4MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('O título / nome do artigo é obrigatório.');
      return;
    }
    if (!code.trim()) {
      setError('O código de referência é obrigatório.');
      return;
    }

    try {
      setIsLoading(true);
      await onSave({
        id: initialData?.id,
        type,
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim(),
        category: category.trim() || 'Geral',
        imageUrl: imageUrl.trim(),
        quantity: Number(quantity) || 0,
        minQuantity: Number(minQuantity) || 1,
        unit: unit.trim() || 'un',
        costPrice: Number(costPrice) || 0,
        salePrice: Number(salePrice) || 0,
        floorPlanId: floorPlanId || undefined,
        zone: zone.trim() || undefined,
        acquisitionDate,
        targetAmortizationMonths: Number(targetAmortizationMonths) || 24,
        defaultAmortizationRate: Number(defaultAmortizationRate) || 0,
        serialNumber: serialNumber.trim(),
        status,
        maintenanceNotes: maintenanceNotes.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Erro ao guardar artigo.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200 my-8">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 text-blue-400 rounded-lg">
              {type === 'EQUIPMENT' ? <Cpu className="w-5 h-5" /> : <Package className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-semibold text-lg leading-tight">
                {initialData ? 'Editar Artigo / Máquina' : 'Adicionar Artigo / Equipamento'}
              </h3>
              <p className="text-xs text-slate-400">
                Registo de património, localização na planta e amortização de máquinas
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
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Seleção do Tipo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Tipo de Artigo
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange('EQUIPMENT')}
                className={`flex items-center justify-center gap-2.5 p-3 rounded-xl border text-sm font-medium transition ${
                  type === 'EQUIPMENT'
                    ? 'border-purple-600 bg-purple-50 text-purple-900 ring-2 ring-purple-600/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Cpu className="w-4 h-4 text-purple-600" />
                <div className="text-left">
                  <span className="block font-semibold">Máquina / Equipamento</span>
                  <span className="text-[11px] text-purple-700/80">Com amortização a 2 anos</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange('CONSUMABLE')}
                className={`flex items-center justify-center gap-2.5 p-3 rounded-xl border text-sm font-medium transition ${
                  type === 'CONSUMABLE'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Package className="w-4 h-4 text-blue-600" />
                <div className="text-left">
                  <span className="block font-semibold">Artigo Consumível</span>
                  <span className="text-[11px] text-blue-700/80">Materiais e stock de armazém</span>
                </div>
              </button>
            </div>
          </div>

          {/* Dados Principais */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Código / Ref. (QR Code) *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Ex: EQP-001"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Designação / Título *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Martelo Demolidor Hilti TE 1000-AVR"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categoria
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Ferramentas Pesadas, Energia, Pintura..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Foto do Artigo (Upload ou URL)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... ou faça upload"
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1 transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Ficheiro</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Preview da Imagem se existir */}
          {imageUrl && (
            <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Preview"
                className="w-14 h-14 object-cover rounded-lg border border-slate-300"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-700">Foto carregada</p>
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remover foto
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Descrição Detalhada
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Características técnicas, especificações, acessórios incluídos..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* LOCALIZAÇÃO FÍSICA NA PLANTA */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-blue-900 font-semibold text-xs">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>Localização Física no Armazém / Estaleiro</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Planta / Instalação
                </label>
                <select
                  value={floorPlanId}
                  onChange={(e) => setFloorPlanId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                >
                  <option value="">Sem planta associada</option>
                  {floorPlans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Zona / Corredor / Prateleira
                </label>
                <input
                  type="text"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="Ex: Corredor A, Prateleira 3 ou Baia 2"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Quantidades e Preços */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quantidade
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Unidade
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
              >
                <option value="un">un (unidade)</option>
                <option value="rolo">rolo</option>
                <option value="lata">lata</option>
                <option value="saco">saco</option>
                <option value="kg">kg</option>
                <option value="m">m (metros)</option>
                <option value="m²">m²</option>
                <option value="litros">litros</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {type === 'EQUIPMENT' ? 'Custo de Aquisição (€) *' : 'Preço de Custo (€)'}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="0.00"
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {type === 'EQUIPMENT' ? 'PVP / Diária Cliente (€)' : 'Preço Venda (€)'}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800"
              />
            </div>
          </div>

          {/* SECÇÃO EXCLUSIVA DE MÁQUINAS: AMORTIZAÇÃO A 2 ANOS */}
          {type === 'EQUIPMENT' && (
            <div className="border border-purple-200 bg-purple-50/50 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-2 text-purple-900 font-semibold text-sm border-b border-purple-200/80 pb-2">
                <Calendar className="w-4 h-4 text-purple-700" />
                <span>Configuração de Amortização (Meta: 2 Anos / 24 Meses)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Data de Aquisição
                  </label>
                  <input
                    type="date"
                    value={acquisitionDate}
                    onChange={(e) => setAcquisitionDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Início do ciclo de 2 anos</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Prazo Amortização (Meses)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={targetAmortizationMonths}
                    onChange={(e) => setTargetAmortizationMonths(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 font-semibold"
                  />
                  <span className="text-[10px] text-purple-700 font-medium mt-1 block">
                    Padrão: 24 meses (2 anos)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Quota Amortização p/ Orçamento (€)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={defaultAmortizationRate}
                    onChange={(e) => setDefaultAmortizationRate(e.target.value)}
                    placeholder="Ex: 50.00"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-purple-900"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">Valor abatido por serviço</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nº de Série / Fabricante
                  </label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="Ex: HLT-8899-PT"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Estado Operacional
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ItemStatus)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                  >
                    <option value="ACTIVE">Ativo / Operacional</option>
                    <option value="MAINTENANCE">Em Manutenção</option>
                    <option value="AMORTIZED">Totalmente Amortizado (Pago)</option>
                    <option value="RETIRED">Abatido / Desativado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Notas de Manutenção e Revisões
                </label>
                <input
                  type="text"
                  value={maintenanceNotes}
                  onChange={(e) => setMaintenanceNotes(e.target.value)}
                  placeholder="Ex: Revisão periódica de 100 horas, troca de escovas..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                />
              </div>
            </div>
          )}

          {/* Botões do Footer */}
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition shadow-sm"
            >
              {isLoading ? 'A guardar...' : initialData ? 'Guardar Alterações' : 'Criar Artigo & Gerar QR Code'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
