'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, ShieldCheck } from 'lucide-react';
import { reviewService } from '@/services/reviewService';
import { ReviewEntry } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { PublicShell } from '@/components/PublicShell';
import { cn } from '@/lib/utils';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Sampah masuk',
    description: 'Sampah dari TPA dimasukkan ke jalur conveyor.',
  },
  {
    step: '02',
    title: 'Conveyor',
    description: 'Belt membawa objek melewati stasiun kamera.',
  },
  {
    step: '03',
    title: 'Kamera & Vision',
    description: 'Kamera menangkap objek, model mendeteksi posisinya.',
  },
  {
    step: '04',
    title: 'Klasifikasi',
    description: 'Objek dikelompokkan ke enam kategori sampah.',
  },
  {
    step: '05',
    title: 'Arm robot',
    description: 'Objek diambil dan dipindah ke penampungan.',
  },
  {
    step: '06',
    title: 'Penampungan',
    description: 'Tercatat SORTED setelah arm mengonfirmasi.',
  },
];

export function LandingPage() {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    reviewService
      .getReviews()
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch(() => {
        if (active) setReviewsError('Ulasan belum dapat dimuat.');
      })
      .finally(() => {
        if (active) setIsLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicShell menu>
      {/* Hero */}
      <section className="w-full bg-gw-bg">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-5 pb-8 pt-7 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-6 lg:pb-16 lg:pt-14">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2">
              <span className="h-[6px] w-[6px] rounded-full bg-gw-primary" aria-hidden="true" />
              <span className="text-[12px] font-semibold text-gw-primary">Pemilahan otomatis · TPA</span>
            </span>

            <h1 className="w-full max-w-[350px] text-[28px] font-semibold leading-[1.16] tracking-[-0.8px] text-gw-ink lg:max-w-[520px] lg:text-[44px] lg:leading-[1.1] lg:tracking-[-1.4px]">
              Pemilahan Sampah Otomatis untuk TPA
            </h1>

            <p className="w-full max-w-[340px] text-[16px] font-normal leading-[1.6] text-gw-body lg:max-w-[480px]">
              Computer Vision, conveyor, dan arm robot memilah sampah secara otomatis.
            </p>

            <div className="flex w-full max-w-[350px] flex-col gap-3 pt-1 lg:max-w-none lg:flex-row lg:items-center">
              <Link
                href="/dashboard"
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gw-primary px-6 text-[16px] font-semibold text-white transition-colors hover:bg-gw-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary lg:w-auto"
              >
                Lihat Dashboard
              </Link>
              <a
                href="#cara-kerja"
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#D8E1DC] bg-white px-6 text-[16px] font-semibold text-[#1E293B] transition-colors hover:bg-gw-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary lg:w-auto"
              >
                Cara Kerja
              </a>
            </div>

            <p className="text-[12px] text-gw-soft">
              Tahap pengembangan · data dashboard masih simulasi
            </p>
          </div>

          <div className="relative mt-4 h-[220px] w-full max-w-[350px] overflow-hidden rounded-2xl bg-[#0B1120] lg:mt-0 lg:max-w-none lg:aspect-[350/220] lg:h-auto">
            <Image
              src="/assets/figcraft/sorting-line.jpg"
              alt="Arm robot memilah sampah di jalur conveyor"
              fill
              sizes="(min-width: 1024px) 520px, 350px"
              className="object-cover"
              priority
            />
            <div className="absolute inset-x-0 bottom-0 flex min-h-[48px] items-center justify-between bg-[rgba(11,17,32,0.85)] px-4">
              <span className="text-[12px] font-semibold text-[#F8FAFC]">Conveyor Line A</span>
              <span className="text-[12px] font-bold tracking-[1px] text-[#34D399]">LIVE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-title"
        className="w-full border-y border-gw-border bg-white"
      >
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-5 py-6 lg:px-6 lg:py-12">
          <p className="text-[12px] font-semibold tracking-[1.5px] text-gw-primary">CARA KERJA</p>
          <h2
            id="cara-kerja-title"
            className="w-full max-w-[330px] text-[20px] font-semibold leading-[1.2] text-gw-ink lg:max-w-none lg:text-[28px]"
          >
            Dari conveyor ke penampungan
          </h2>

          <ol className="mt-2 grid w-full gap-4 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="flex w-full items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[12px] font-bold text-gw-primary">
                  {item.step}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="text-[16px] font-semibold text-gw-ink">{item.title}</h3>
                  <p className="text-[12px] leading-[1.5] text-gw-muted lg:text-[13px]">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Kategori */}
      <section aria-labelledby="kategori-title" className="w-full bg-gw-bg">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 px-5 py-6 lg:px-6 lg:py-12">
          <p className="text-[12px] font-semibold tracking-[1.5px] text-gw-primary">KATEGORI</p>
          <h2 id="kategori-title" className="text-[20px] font-semibold text-gw-ink lg:text-[28px]">
            Enam kategori sampah
          </h2>

          <ul className="mt-1 grid w-full grid-cols-3 gap-2 lg:grid-cols-6">
            {Object.values(WASTE_CATEGORIES).map((category) => (
              <li
                key={category.id}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-gw-border bg-white p-3"
              >
                <span
                  className="h-[9px] w-[9px] shrink-0 rounded-full"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                <span className="truncate text-[12px] font-semibold text-[#1E293B]">{category.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ulasan warga (kirim masukan lewat tombol feedback) */}
      <section aria-labelledby="ulasan-title" className="w-full border-t border-gw-border bg-white">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 px-5 py-6 lg:px-6 lg:py-12">
          <div className="flex flex-col gap-1">
            <h2 id="ulasan-title" className="text-[20px] font-semibold text-gw-ink lg:text-[28px]">
              Ulasan warga
            </h2>
            <p className="text-[12px] leading-[1.5] text-gw-muted lg:text-[14px]">
              Masukan pengunjung dan balasan pengurus. Kirim masukan lewat tombol feedback di kanan bawah.
            </p>
          </div>

          {isLoadingReviews ? (
            <p className="rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
              Memuat ulasan warga…
            </p>
          ) : reviewsError ? (
            <p className="rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
              {reviewsError}
            </p>
          ) : reviews.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
              Belum ada ulasan. Jadilah yang pertama memberi masukan.
            </p>
          ) : (
            <ul className="mt-1 flex flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:gap-4">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-xl border border-gw-border bg-gw-bg p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-gw-ink">{review.name}</h3>
                    <span className="text-[11px] text-gw-muted">{review.createdAt}</span>
                  </div>
                  <div
                    className="mt-1 flex items-center gap-0.5"
                    aria-label={`Rating ${review.rating} dari 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={cn(
                          'h-3.5 w-3.5',
                          star <= review.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-[#E2E8F0] text-[#E2E8F0]'
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[12px] leading-[1.6] text-gw-body">{review.message}</p>

                  {review.adminReply && (
                    <div className="mt-2 rounded-lg border-l-2 border-gw-primary bg-[#ECFDF5] p-3">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gw-primary">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        Balasan pengurus
                      </span>
                      <p className="mt-1 text-[12px] leading-[1.6] text-gw-body">{review.adminReply.message}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
