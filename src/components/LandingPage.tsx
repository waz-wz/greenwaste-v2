'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  LayoutDashboard,
  Video,
  Sparkles,
  Smartphone,
  Recycle,
  Star,
  Send,
  MessageSquareHeart,
  ShieldCheck,
} from 'lucide-react';
import { reviewService } from '@/services/reviewService';
import { errorMessage } from '@/lib/api';
import { ReviewEntry } from '@/types';
import { PublicShell } from '@/components/PublicShell';
import { cn } from '@/lib/utils';

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'Masukkan Sampah',
    description:
      'Ibu-ibu atau warga cukup meletakkan sampah ke jalur masuk mesin tanpa repot memilah manual.',
    icon: Recycle,
    accentClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    step: '2',
    title: 'Mesin Memilah Otomatis',
    description:
      'Kamera pintar mengenali 6 jenis sampah (Kaca, Kardus, Kertas, Logam, Organik, Plastik) secara otomatis.',
    icon: Sparkles,
    accentClass: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
  },
  {
    step: '3',
    title: 'Pantau Tong Lewat HP',
    description:
      'Cek isi setiap tong dari HP kapan saja sehingga petugas segera tahu jika tong hampir penuh.',
    icon: Smartphone,
    accentClass: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  },
];

export function LandingPage() {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    reviewService
      .getReviews()
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch((err: unknown) => {
        if (active) {
          setFormError(errorMessage(err, 'Gagal memuat ulasan warga.'));
        }
      })
      .finally(() => {
        if (active) setIsLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(false);

    if (!name.trim()) {
      setFormError('Mohon isi nama Anda terlebih dahulu.');
      return;
    }
    if (!message.trim()) {
      setFormError('Mohon tulis pesan atau masukan Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await reviewService.addReview({ name, rating, message });
      setReviews(updated);
      setName('');
      setRating(5);
      setMessage('');
      setSubmitSuccess(true);

      setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      setFormError(errorMessage(err, 'Ulasan gagal dikirim. Coba lagi.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>Bank Sampah &amp; PKK Desa Bersih</span>
            </div>

            <h2 className="text-[26px] sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
              GreenWaste — Pemilah Sampah Otomatis untuk Warga
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto md:mx-0">
              Alat pintar yang membantu ibu-ibu PKK dan warga desa memilah sampah secara otomatis ke 6 tong berbeda, sekaligus memantau isi tong langsung dari HP.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm transition-all active:scale-[0.99]"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Lihat Kondisi Tong</span>
              </Link>
              <Link
                href="/live-cam"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold text-slate-800 dark:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all active:scale-[0.99]"
              >
                <Video className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Tonton Live Cam</span>
              </Link>
            </div>
          </div>

          <div className="w-32 h-32 sm:w-44 sm:h-44 flex items-center justify-center shrink-0">
            <Image
              src="/logo.svg"
              alt="Ilustrasi Logo GreenWaste"
              width={176}
              height={176}
              className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.3)] dark:drop-shadow-[0_6px_16px_rgba(255,255,255,0.35)]"
              priority
            />
          </div>
        </div>
      </section>

      {/* Cara Kerja Singkat (3 Langkah) */}
      <section className="space-y-4" aria-label="Cara Kerja Singkat">
        <div className="text-center sm:text-left">
          <h2 className="text-[22px] sm:text-2xl font-bold text-slate-900 dark:text-white">
            Cara Kerja Singkat
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Cukup 3 langkah mudah untuk ikut memilah sampah bersama warga.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0',
                      item.accentClass
                    )}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Langkah {item.step}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section Ulasan & Masukan Pengguna */}
      <section
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm space-y-6"
        aria-label="Ulasan dan Masukan Pengguna"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <MessageSquareHeart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-[20px] sm:text-2xl font-bold text-slate-900 dark:text-white">
              Ulasan &amp; Masukan Pengguna
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400">
              Bagikan pengalaman atau saran Ibu/Bapak agar alat ini makin bermanfaat.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Input Ulasan */}
          <form
            onSubmit={handleSubmitReview}
            className="lg:col-span-5 space-y-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5"
          >
            <div>
              <label
                htmlFor="reviewer-name"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Nama Anda
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Bu Siti - RT 02"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <span className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Penilaian (Bintang)
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = starValue <= rating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      aria-label={`Beri ${starValue} bintang`}
                      className="p-1 rounded-lg hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-amber-400"
                    >
                      <Star
                        className={cn(
                          'w-8 h-8 transition-colors',
                          active
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        )}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-base font-semibold text-slate-700 dark:text-slate-300">
                  ({rating}/5)
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="reviewer-message"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Pesan / Masukan
              </label>
              <textarea
                id="reviewer-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis pendapat atau saran Anda di sini..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            {formError && (
              <p className="text-base font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            {submitSuccess && (
              <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 px-3 py-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30">
                Terima kasih! Ulasan Anda sudah tersimpan.
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-base font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
              <span>{isSubmitting ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}</span>
            </button>
          </form>

          {/* Daftar Ulasan Warga */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Kata Warga &amp; Ibu PKK ({reviews.length})
            </h3>

            {isLoadingReviews ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-base text-slate-500 dark:text-slate-400">
                Memuat ulasan warga...
              </div>
            ) : reviews.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-base text-slate-500 dark:text-slate-400">
                Belum ada ulasan. Jadilah yang pertama memberikan masukan!
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        {rev.name}
                      </h4>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {rev.createdAt}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Rating ${rev.rating} dari 5`}
                    >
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

                    <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rev.message}
                    </p>

                    {/* Balasan Pengurus / Admin (Menjorok ke dalam) */}
                    {rev.adminReply && (
                      <div className="ml-4 sm:ml-6 mt-2 p-3.5 rounded-r-2xl rounded-bl-2xl border-l-4 border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Balasan Pengurus / Admin</span>
                          </span>
                          <span className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                            {rev.adminReply.repliedAt}
                          </span>
                        </div>
                        <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                          {rev.adminReply.message}
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
