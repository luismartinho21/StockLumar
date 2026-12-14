'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, User, KeyRound, Delete, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserProfile } from '@/types';

interface PinAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
}

export default function PinAuthModal({
  isOpen,
  onClose,
  users,
  currentUser,
  onSelectUser,
}: PinAuthModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(null);

    if (next.length === 4) {
      const matched = users.find((u) => u.isActive && u.pin === next);
      if (matched) {
        onSelectUser(matched);
        setPin('');
        onClose();
      } else {
        setError('PIN inválido. Tente novamente.');
        setTimeout(() => setPin(''), 400);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(null);
  };

  const activeUsers = users.filter((u) => u.isActive);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600/30 text-blue-400 rounded-lg">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Acesso por PIN</h3>
              <p className="text-xs text-slate-400">Trocar entre Gestor e Funcionário</p>
            </div>
          </div>
          <button
            onClick={() => {
              setPin('');
              setError(null);
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Utilizador atual */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs">
            <div className="flex items-center gap-2">
              {currentUser.role === 'ADMIN' ? (
                <ShieldCheck className="w-4 h-4 text-purple-600" />
              ) : (
                <User className="w-4 h-4 text-emerald-600" />
              )}
              <div>
                <span className="text-slate-400 block text-[10px]">Sessão Atual:</span>
                <span className="font-bold text-slate-800">{currentUser.name}</span>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                currentUser.role === 'ADMIN'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {currentUser.role === 'ADMIN' ? 'GESTOR' : 'FUNCIONÁRIO'}
            </span>
          </div>

          {/* Indicadores dos 4 dígitos */}
          <div className="flex flex-col items-center">
            <p className="text-xs text-slate-500 mb-3">Introduza o PIN de 4 dígitos:</p>
            <div className="flex gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition ${
                    pin.length > i
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-slate-50 text-slate-300'
                  }`}
                >
                  {pin.length > i ? '•' : ''}
                </div>
              ))}
            </div>
            {error && (
              <p className="text-xs text-red-600 font-medium mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </p>
            )}
          </div>

          {/* Teclado Numérico */}
          <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError(null);
              }}
              className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 font-semibold text-xs transition"
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* Atalhos Demo para testar rapidamente */}
          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Contas Demo (Clique para entrar ou use o PIN):
            </p>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {activeUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    onSelectUser(u);
                    setPin('');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-xs transition"
                >
                  <div className="flex items-center gap-2">
                    {u.role === 'ADMIN' ? (
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                    ) : (
                      <User className="w-4 h-4 text-emerald-600" />
                    )}
                    <span className="font-semibold text-slate-800">{u.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      PIN: {u.pin}
                    </span>
                    {currentUser.id === u.id && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
