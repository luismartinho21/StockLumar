'use client';

import React, { useEffect, useState } from 'react';
import { X, Download, Printer, Copy, Check, QrCode as QrCodeIcon, Cpu, Package } from 'lucide-react';
import { Item } from '@/types';
import { generateQrCodeDataUrl, getItemQrPayload } from '@/lib/qrcode';
import { exportItemLabelPdf } from '@/lib/pdf-export';

interface QRCodeModalProps {
  item: Item | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QRCodeModal({ item, isOpen, onClose }: QRCodeModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (item && isOpen) {
      const payload = getItemQrPayload(item);
      generateQrCodeDataUrl(payload)
        .then(setQrDataUrl)
        .catch(console.error);
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `QRCode_${item.code}_${item.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrintLabel = async () => {
    try {
      setIsExporting(true);
      await exportItemLabelPdf(item);
    } catch (err) {
      console.error('Erro ao gerar etiqueta PDF:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(item.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600/30 text-blue-400 rounded-lg">
              <QrCodeIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base leading-tight">Etiqueta & QR Code</h3>
              <p className="text-xs text-slate-400">Identificação para impressão e stock</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center">
          {/* Badge do Tipo */}
          <div className="flex items-center gap-2 mb-3">
            {item.type === 'EQUIPMENT' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                <Cpu className="w-3.5 h-3.5" /> Máquina / Equipamento
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                <Package className="w-3.5 h-3.5" /> Artigo Consumível
              </span>
            )}
            <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-1 rounded-md text-slate-800 border border-slate-200">
              {item.code}
            </span>
          </div>

          <h4 className="text-center font-bold text-slate-800 text-lg leading-snug max-w-xs mb-1">
            {item.name}
          </h4>
          <p className="text-xs text-slate-500 mb-4">{item.category}</p>

          {/* QR Code Container */}
          <div className="p-4 bg-white rounded-2xl border-2 border-dashed border-slate-300 shadow-sm flex flex-col items-center">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code ${item.name}`}
                className="w-56 h-56 object-contain rounded-lg"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-slate-400 text-sm">
                A gerar QR Code...
              </div>
            )}
            <p className="text-[11px] text-slate-400 mt-2 font-mono">
              Scan direto para abrir a ficha no telemóvel
            </p>
          </div>

          {/* Detalhes Rápidos */}
          <div className="w-full mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex justify-around">
            <div>
              <span className="text-slate-400 block text-[10px]">Custo Aquisição:</span>
              <span className="font-semibold text-slate-800">{item.costPrice.toFixed(2)} €</span>
            </div>
            {item.type === 'EQUIPMENT' ? (
              <div>
                <span className="text-slate-400 block text-[10px]">Amortização Alvo:</span>
                <span className="font-semibold text-indigo-700">2 Anos (24 Meses)</span>
              </div>
            ) : (
              <div>
                <span className="text-slate-400 block text-[10px]">Stock Atual:</span>
                <span className="font-semibold text-blue-700">{item.quantity} {item.unit}</span>
              </div>
            )}
            <div>
              <span className="text-slate-400 block text-[10px]">Valor Orçamento:</span>
              <span className="font-semibold text-slate-800">{item.salePrice.toFixed(2)} €</span>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="grid grid-cols-2 gap-3 w-full mt-5">
            <button
              onClick={handlePrintLabel}
              disabled={isExporting}
              className="flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition shadow-sm hover:shadow"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>{isExporting ? 'A gerar...' : 'Imprimir Etiqueta'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition shadow-sm hover:shadow"
            >
              <Download className="w-4 h-4" />
              <span>Descarregar PNG</span>
            </button>
          </div>

          <button
            onClick={handleCopyCode}
            className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Código copiado!' : `Copiar código de referência (${item.code})`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
