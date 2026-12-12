'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { systemService } from '@/services/systemService';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { endAdminSession, hasAdminSession, startAdminSession } from '@/lib/adminAuth';
import { Navbar } from '@/components/Navbar';
import { FloatingBottomNav } from '@/components/FloatingBottomNav';
import { ConfirmModal } from '@/components/ConfirmModal';

const DEFAULT_ADMIN_PIN = '123456';

interface AdminShellProps {
  children: React.ReactNode;
  /** Layar penuh tanpa padding/footer, dipakai konsol operator live monitor. */
  fullBleed?: boolean;
}

export function AdminShell({ children, fullBleed = false }: AdminShellProps) {
  const router = useRouter();
  const {
    mode,
    toggleMode,
    isEmergencyStopped,
    triggerEmergencyStop,
    resetEmergencyStop,
    error: machineError,
  } = useWaste();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  useEffect(() => {
    setIsAuthenticated(hasAdminSession());
    setIsCheckingAuth(false);
  }, []);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifyingPin(true);
    setPinError(null);
    try {
      const valid = await systemService.verifyAdminPin(pinInput.trim());
      if (!valid) {
        setPinError('PIN salah. Silakan masukkan PIN pengurus yang benar.');
        return;
      }
      startAdminSession();
      setIsAuthenticated(true);
      setPinInput('');
    } catch (err) {
      setPinError(errorMessage(err, 'Server tidak dapat dihubungi. Coba lagi.'));
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const handleExitAdmin = () => {
    endAdminSession();
    setIsAuthenticated(false);
    router.push('/');
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#f5f7f6] dark:bg-[#0b1120] flex items-center justify-center p-4">
        <p className="text-base font-medium text-slate-500 dark:text-slate-400">
          Memeriksa akses admin...
        </p>
      </div>
    );
  }

  // PIN Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f5f7f6] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center p-4 transition-colors">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-lg space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <Image
                src="/logo.svg"
                alt="Logo GreenWaste"
                width={64}
                height={64}
                className="w-full h-full object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)] dark:drop-shadow-[0_3px_10px_rgba(255,255,255,0.5)]"
                priority
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold mb-2">
                <Lock className="w-3.5 h-3.5" />
                <span>Akses Terbatas Pengurus</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Login Panel Admin
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-400 mt-1">
                Masukkan PIN pengurus untuk mengatur mesin dan memoderasi ulasan.
              </p>
            </div>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                PIN Keamanan
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError(null);
                  }}
                  placeholder="Masukkan 6 digit PIN"
                  autoFocus
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-base font-mono tracking-widest text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                PIN default demo: <strong className="font-mono">{DEFAULT_ADMIN_PIN}</strong>
              </p>
            </div>

            {pinError && (
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              disabled={isVerifyingPin}
              className="w-full py-3 px-5 rounded-xl text-base font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-sm active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isVerifyingPin ? 'Memeriksa PIN...' : 'Masuk ke Dashboard Admin'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-base font-medium text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Keluar / Ke Halaman Publik</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-[#f5f7f6] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200',
        fullBleed ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
      )}
    >
      <Navbar
        variant="admin"
        mode={mode}
        onToggleMode={toggleMode}
        isEmergencyStopped={isEmergencyStopped}
        onEmergencyStop={() => setIsEmergencyModalOpen(true)}
        onResetEmergency={resetEmergencyStop}
        onExitAdmin={handleExitAdmin}
      />

      <main
        className={cn(
          'w-full',
          fullBleed
            ? 'flex min-h-0 flex-1 flex-col'
            : 'flex-1 max-w-7xl mx-auto p-4 sm:p-6 space-y-6'
        )}
      >
        {machineError && (
          <div
            className={cn(
              'rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-200',
              fullBleed && 'mx-3 mt-2 shrink-0 sm:mx-4'
            )}
          >
            Perintah mesin gagal / server belum tersambung: {machineError}
          </div>
        )}
        {children}
      </main>

      {!fullBleed && (
        <footer className="border-t border-slate-200 dark:border-slate-800 pt-5 pb-28 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto text-center text-sm text-slate-600 dark:text-slate-400">
            GreenWaste • Panel Pengurus &amp; Teknisi Pemilah Sampah
          </div>
        </footer>
      )}

      <FloatingBottomNav variant="admin" />

      <ConfirmModal
        isOpen={isEmergencyModalOpen}
        title="Matikan Mesin Sementara?"
        subtitle="Berhenti Darurat (Keamanan)"
        description="Mesin jalan dan alat pemilah sampah akan berhenti seketika. Anda bisa menyalakannya kembali kapan saja jika sudah aman."
        confirmLabel="Ya, Matikan Mesin"
        tone="danger"
        icon="power"
        onClose={() => setIsEmergencyModalOpen(false)}
        onConfirm={triggerEmergencyStop}
      />
    </div>
  );
}
