'use client';

import React from 'react';
import { X, AlertTriangle, Power, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'warning';
  icon?: 'power' | 'trash';
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  subtitle,
  description,
  confirmLabel,
  tone = 'danger',
  icon = 'power',
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const isDanger = tone === 'danger';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm">
      <div
        className={cn(
          'relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border-2 p-6 shadow-2xl',
          isDanger ? 'border-rose-500' : 'border-amber-500'
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div
            className={cn(
              'p-3 rounded-2xl',
              isDanger
                ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400'
                : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
            )}
          >
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p
              className={cn(
                'text-sm font-medium',
                isDanger
                  ? 'text-rose-600 dark:text-rose-300'
                  : 'text-amber-700 dark:text-amber-300'
              )}
            >
              {subtitle}
            </p>
          </div>
        </div>

        <p className="text-base text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
          {description}
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-base font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-white shadow-md active:scale-95 transition-all',
              isDanger
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-amber-600 hover:bg-amber-500'
            )}
          >
            {icon === 'trash' ? (
              <Trash2 className="w-4 h-4" />
            ) : (
              <Power className="w-4 h-4" />
            )}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
