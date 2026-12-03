'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Lock,
  ArrowLeft,
  Star,
  Trash2,
  MessageSquare,
  KeyRound,
  Reply,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { useTheme } from '@/hooks/useTheme';
import { reviewService } from '@/services/reviewService';
import { ReviewEntry, WasteCategory } from '@/types';
import { Navbar } from '@/components/Navbar';
import { CameraFeed } from '@/components/CameraFeed';
import { ActuatorCard } from '@/components/ActuatorCard';
import { ManualOverrideControls } from '@/components/ManualOverrideControls';
import { BinCapacityCards } from '@/components/BinCapacityCards';
import { TelemetrySummaryCard } from '@/components/TelemetrySummaryCard';
import { CompositionCharts } from '@/components/CompositionCharts';
import { ConfirmModal } from '@/components/ConfirmModal';
import { cn } from '@/lib/utils';

const ADMIN_AUTH_KEY = 'greenwaste-admin-auth';
const DEFAULT_ADMIN_PIN = '123456';

export function AdminDashboard() {
  const router = useRouter();
  const {
    mode,
    toggleMode,
    isEmergencyStopped,
    triggerEmergencyStop,
    resetEmergencyStop,
    isPaused,
    togglePause,
    conveyorSpeed,
    setConveyorSpeed,
    telemetry,
    bins,
    emptyBin,
    actuator,
    currentDetection,
    manualTriggerBin,
  } = useWaste();

  const { isDark, toggleTheme } = useTheme();

  // Client-side PIN authentication state
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Confirmation modals
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [pendingEmptyBin, setPendingEmptyBin] = useState<WasteCategory | null>(null);

  // Review moderation state
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  useEffect(() => {
    const storedAuth = window.sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
    setIsAuthenticated(storedAuth);
    setIsCheckingAuth(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      setReviews(reviewService.getReviews());
    }
  }, [isAuthenticated]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEFAULT_ADMIN_PIN) {
      window.sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      setIsAuthenticated(true);
      setPinError(null);
      setPinInput('');
    } else {
      setPinError('PIN salah. Silakan masukkan PIN pengurus yang benar.');
    }
  };

  const handleExitAdmin = () => {
    window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setIsAuthenticated(false);
    router.push('/');
  };

  const handleDeleteReview = (id: string) => {
    const updated = reviewService.deleteReview(id);
    setReviews(updated);
    if (replyingId === id) {
      setReplyingId(null);
      setReplyDraft('');
    }
  };

  const handleOpenReply = (rev: ReviewEntry) => {
    setReplyingId(rev.id);
    setReplyDraft(rev.adminReply?.message ?? '');
  };

  const handleCancelReply = () => {
    setReplyingId(null);
    setReplyDraft('');
  };

  const handleSendReply = (id: string) => {
    if (!replyDraft.trim()) return;
    const updated = reviewService.replyReview(id, replyDraft);
    setReviews(updated);
    setReplyingId(null);
    setReplyDraft('');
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
                PIN default demo: <strong className="font-mono">123456</strong>
              </p>
            </div>

            {pinError && (
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 px-5 rounded-xl text-base font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm active:scale-[0.99] transition-all"
            >
              Masuk ke Dashboard Admin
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
    <div className="min-h-screen bg-[#f5f7f6] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Header Admin Lengkap */}
      <Navbar
        variant="admin"
        mode={mode}
        onToggleMode={toggleMode}
        isEmergencyStopped={isEmergencyStopped}
        onEmergencyStop={() => setIsEmergencyModalOpen(true)}
        onResetEmergency={resetEmergencyStop}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onExitAdmin={handleExitAdmin}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Top Grid: Kamera & Kontrol Teknis (Kiri) + Metrik, Tong & Grafik (Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Panel Kiri (5 Kolom) */}
          <div className="lg:col-span-5 space-y-5">
            <CameraFeed
              currentDetection={currentDetection}
              isEmergencyStopped={isEmergencyStopped}
              conveyorSpeed={conveyorSpeed}
              isPaused={isPaused}
              onTogglePause={togglePause}
            />

            <ActuatorCard
              actuator={actuator}
              isEmergencyStopped={isEmergencyStopped}
              onSpeedChange={setConveyorSpeed}
            />

            <ManualOverrideControls
              mode={mode}
              isEmergencyStopped={isEmergencyStopped}
              onTriggerBin={manualTriggerBin}
              activeDivertingBin={actuator.activeTargetBin}
            />
          </div>

          {/* Panel Kanan (7 Kolom) */}
          <div className="lg:col-span-7 space-y-5">
            <TelemetrySummaryCard telemetry={telemetry} bins={bins} />

            {/* 6 Kartu Kapasitas Tong dengan Tombol Kosongkan (konfirmasi) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Isi Tong Sampah (Kontrol Petugas)
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Pantau dan kosongkan tong sampah yang sudah penuh
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Masih Muat
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Hampir Penuh
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Penuh
                  </span>
                </div>
              </div>

              <BinCapacityCards
                bins={bins}
                readOnly={false}
                onEmptyBin={(category) => setPendingEmptyBin(category)}
              />
            </div>

            {/* Grafik Batang Jenis Sampah */}
            <CompositionCharts bins={bins} isDark={isDark} />
          </div>
        </div>

        {/* Bagian Bawah: Moderasi Ulasan Publik */}
        <section
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4"
          aria-label="Moderasi Ulasan Warga"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Moderasi Ulasan Warga
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Kelola ulasan dan masukan yang dikirim dari halaman publik ({reviews.length} ulasan)
                </p>
              </div>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-base text-slate-500 dark:text-slate-400">
              Tidak ada ulasan warga saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-white">
                          {rev.name}
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {rev.createdAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              'w-4 h-4',
                              star <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-700'
                            )}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rev.message}
                    </p>

                    {rev.adminReply && replyingId !== rev.id && (
                      <div className="ml-3 pl-3 py-2.5 pr-3 rounded-r-xl rounded-bl-xl border-l-4 border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Balasan Pengurus / Admin</span>
                          </span>
                          <span className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                            {rev.adminReply.repliedAt}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                          {rev.adminReply.message}
                        </p>
                      </div>
                    )}

                    {replyingId === rev.id && (
                      <div className="mt-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 space-y-2.5">
                        <label
                          htmlFor={`reply-${rev.id}`}
                          className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                        >
                          Balasan Pengurus / Admin
                        </label>
                        <textarea
                          id={`reply-${rev.id}`}
                          rows={2}
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Tulis balasan untuk warga..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleCancelReply}
                            className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={!replyDraft.trim()}
                            onClick={() => handleSendReply(rev.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Kirim Balasan</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenReply(rev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-500/30 transition-colors"
                    >
                      <Reply className="w-4 h-4" />
                      <span>{rev.adminReply ? 'Edit Balasan' : 'Balas'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:border-rose-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Modal Konfirmasi Matikan Mesin */}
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

      {/* Modal Konfirmasi Kosongkan Tong */}
      <ConfirmModal
        isOpen={pendingEmptyBin !== null}
        title={`Kosongkan Tong ${pendingEmptyBin ?? ''}?`}
        subtitle="Reset Kapasitas Wadah"
        description={`Pastikan tong sampah ${pendingEmptyBin ?? ''} sudah benar-benar dikosongkan oleh petugas sebelum mereset hitungannya ke 0%.`}
        confirmLabel="Ya, Kosongkan"
        tone="warning"
        icon="trash"
        onClose={() => setPendingEmptyBin(null)}
        onConfirm={() => {
          if (pendingEmptyBin) {
            emptyBin(pendingEmptyBin);
          }
        }}
      />

      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
        GreenWaste • Panel Pengurus &amp; Teknisi Pemilah Sampah
      </footer>
    </div>
  );
}
