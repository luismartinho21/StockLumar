'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertCircle } from 'lucide-react';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

export default function QRScannerModal({ isOpen, onClose, onScanSuccess }: QRScannerModalProps) {
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerElementId = 'qr-reader-container';

  useEffect(() => {
    if (!isOpen) {
      if (scannerRef.current && isScanning) {
        scannerRef.current.stop().catch(err => console.error('Erro ao parar scanner:', err));
        setIsScanning(false);
      }
      return;
    }

    setScannerError(null);

    // Timeout breve para garantir que a div #qr-reader-container já foi montada no DOM
    const timer = setTimeout(() => {
      const html5QrCode = new Html5Qrcode(readerElementId);
      scannerRef.current = html5QrCode;

      html5QrCode.start(
        { facingMode: 'environment' }, // câmara traseira no telemóvel
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Ao ler com sucesso
          html5QrCode.stop().then(() => {
            setIsScanning(false);
            onScanSuccess(decodedText);
          }).catch(() => {
            onScanSuccess(decodedText);
          });
        },
        (_errorMessage) => {
          // frames sem QR code detetado (normal)
        }
      ).then(() => {
        setIsScanning(true);
      }).catch((err) => {
        console.error('Falha ao aceder à câmara:', err);
        setScannerError('Não foi possível aceder à câmara. Por favor verifique as permissões do navegador.');
        setIsScanning(false);
      });
    }, 300);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [isOpen, onScanSuccess, isScanning]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 text-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2 font-semibold text-lg text-slate-100">
            <Camera className="w-5 h-5 text-blue-400" />
            <span>Leitor de QR Code</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center">
          <p className="text-sm text-slate-300 text-center mb-4">
            Aponte a câmara para o QR Code da máquina ou artigo para o abrir instantaneamente.
          </p>

          {scannerError ? (
            <div className="w-full p-4 bg-red-950/50 border border-red-800/80 rounded-xl text-red-200 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Acesso à Câmara Não Permitido</p>
                <p className="text-xs text-red-300 mt-1">{scannerError}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Dica: Também pode pesquisar manualmente pelo código (ex: EQP-001) na barra de pesquisa.
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center justify-center">
              <div 
                id={readerElementId} 
                className="w-full max-w-[320px] aspect-square rounded-xl overflow-hidden bg-black border-2 border-blue-500/50 relative"
              />
              <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Câmara ativa e a rastrear código...
              </p>
            </div>
          )}

          <div className="mt-5 w-full flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-medium transition"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
