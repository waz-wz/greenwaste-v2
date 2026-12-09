'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { reviewService } from '@/services/reviewService';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

interface FeedbackPanelProps {
  open: boolean;
  onClose: () => void;
}

const FEEDBACK_CATEGORIES = ['Saran fitur', 'Masalah', 'Tampilan', 'Data & alat', 'Lainnya'];

export function FeedbackPanel({ open, onClose }: FeedbackPanelProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('');
  const [rating, setRating] = useState(4);
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setName('');
    setEmail('');
    setCategory('');
    setRating(4);
    setMessage('');
    setAnonymous(true);
    setFormError(null);
    setIsSent(false);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!category) {
      setFormError('Mohon pilih kategori feedback.');
      return;
    }
    if (!message.trim()) {
      setFormError('Mohon tulis pesan atau masukan Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewService.addReview({
        name: anonymous ? 'Anonim' : name.trim() || 'Anonim',
        rating,
        message: `[${category}] ${message.trim()}`,
      });
      setIsSent(true);
      setMessage('');
      setCategory('');
      setRating(4);
      window.setTimeout(onClose, 1400);
    } catch (err) {
      setFormError(
        err instanceof TypeError
          ? 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.'
          : errorMessage(err, 'Feedback gagal dikirim. Coba lagi.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center px-4 pb-[92px] sm:items-center sm:pb-4">
      <button
        type="button"
        aria-label="Tutup panel feedback"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-transparent"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        className="relative max-h-[calc(100vh-190px)] w-full max-w-[360px] overflow-y-auto rounded-[24px] border border-gw-border bg-gw-card shadow-[0_16px_40px_rgba(11,18,32,0.12)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.6)] sm:max-h-[85vh]"
      >
        <div className="flex items-center justify-between gap-3 bg-gw-primary px-5 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="feedback-title" className="text-[14px] font-semibold text-white">
              Kirim Feedback
            </h2>
            <p className="text-[11px] font-medium text-[#D1FAE5]">Anonim · tanpa akun</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Image src="/assets/figcraft/icon-close.svg" alt="" width={15} height={15} className="h-[15px] w-[15px]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 bg-gw-card p-5" noValidate>
          <p className="text-[12px] leading-[1.6] text-gw-muted">
            Bantu kami mengembangkan GreenWaste. Masukan dipakai untuk evaluasi pengembangan.
          </p>

          <div className="flex flex-row items-start gap-2">
            <div className="flex w-full max-w-[141px] flex-col gap-2">
              <label htmlFor="feedback-name" className="text-[12px] font-semibold text-gw-body">
                Nama (opsional)
              </label>
              <input
                ref={nameRef}
                id="feedback-name"
                type="text"
                value={anonymous ? '' : name}
                onChange={(event) => setName(event.target.value)}
                disabled={anonymous}
                placeholder="Nama Anda"
                autoComplete="name"
                className="min-h-[40px] w-full rounded-lg border border-gw-border bg-gw-card px-3 text-[12px] text-gw-ink placeholder:text-gw-muted focus-visible:border-gw-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gw-primary/25 disabled:bg-gw-bg disabled:text-gw-muted"
              />
            </div>
            <div className="flex w-full max-w-[141px] flex-col gap-2">
              <label htmlFor="feedback-email" className="text-[12px] font-semibold text-gw-body">
                Email (opsional)
              </label>
              <input
                id="feedback-email"
                type="email"
                value={anonymous ? '' : email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={anonymous}
                placeholder="nama@email.com"
                autoComplete="email"
                className="min-h-[40px] w-full rounded-lg border border-gw-border bg-gw-card px-3 text-[12px] text-gw-ink placeholder:text-gw-muted focus-visible:border-gw-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gw-primary/25 disabled:bg-gw-bg disabled:text-gw-muted"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="feedback-category" className="text-[12px] font-semibold text-gw-body">
              Kategori feedback <span className="text-gw-primary">*</span>
            </label>
            <select
              id="feedback-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
              className="min-h-[40px] w-full rounded-lg border border-gw-border bg-gw-card px-3 text-[12px] text-gw-ink focus-visible:border-gw-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gw-primary/25"
            >
              <option value="">Pilih kategori</option>
              {FEEDBACK_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-[12px] font-semibold text-gw-body">Rating pengalaman website</legend>
            <div className="flex flex-row gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Beri ${value} dari 5 bintang`}
                  aria-pressed={rating === value}
                  className="rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary"
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      'h-[18px] w-[18px]',
                      value <= rating
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'fill-[#E2E8F0] text-[#E2E8F0] dark:fill-[#334155] dark:text-[#334155]'
                    )}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <label htmlFor="feedback-message" className="text-[12px] font-semibold text-gw-body">
              Pesan <span className="text-gw-primary">*</span>
            </label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              rows={3}
              placeholder="Tulis masukan Anda"
              className="min-h-[76px] w-full resize-y rounded-lg border border-gw-border bg-gw-card p-3 text-[12px] text-gw-ink placeholder:text-gw-muted focus-visible:border-gw-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gw-primary/25"
            />
          </div>

          <label className="flex cursor-pointer flex-row items-center gap-2">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(event) => setAnonymous(event.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-lg border border-gw-border bg-gw-card transition-colors peer-checked:border-gw-accent peer-checked:bg-gw-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gw-primary"
            >
              {anonymous && (
                <Image src="/assets/figcraft/icon-check.svg" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
              )}
            </span>
            <span className="text-[12px] font-medium text-gw-body">Kirim sebagai anonim</span>
          </label>

          {formError && (
            <p role="alert" className="text-[12px] font-medium text-[#B91C1C] dark:text-rose-300">
              {formError}
            </p>
          )}
          {isSent && (
            <p role="status" className="text-[12px] font-medium text-gw-primary">
              Terima kasih! Feedback Anda sudah terkirim.
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gw-primary px-4 text-[14px] font-semibold text-white transition-colors hover:bg-gw-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Mengirim…' : 'Kirim Feedback'}
          </button>

          <p className="text-[12px] leading-[1.5] text-gw-muted">
            Email tidak ditampilkan ke publik. Rating menilai pengalaman website, bukan akurasi mesin
            pemilahan.
          </p>
        </form>
      </div>
    </div>
  );
}
