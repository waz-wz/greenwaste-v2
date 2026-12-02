import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Gauge,
  LayoutGrid,
  MonitorDot,
  Recycle,
} from 'lucide-react';
import { FloatingMenu } from '@/components/monitor/FloatingMenu';

interface VariantLink {
  href: string;
  title: string;
  desc: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const VARIANTS: VariantLink[] = [
  {
    href: '/monitor',
    title: 'Dashboard Utama',
    desc: 'Tampilan pemantauan lengkap: kamera, isi tong, grafik komposisi, dan kontrol mesin.',
    tag: 'Lengkap',
    icon: LayoutGrid,
    accent: 'from-emerald-500 to-teal-600',
  },
  {
    href: '/monitor/v1',
    title: 'V1 · Operator Console',
    desc: 'Tampilan gelap ala HMI industri. Kamera penuh, hitungan objek per kelas, dan navigasi sidebar.',
    tag: 'Konsol',
    icon: MonitorDot,
    accent: 'from-cyan-500 to-blue-600',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-900 transition-colors dark:bg-[#0b1120] dark:text-slate-100">
      <FloatingMenu theme="light" />

      <main className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
            <Recycle className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              GreenWaste
            </p>
            <h1 className="text-lg font-bold">Pemilah Sampah Pintar</h1>
          </div>
        </div>

        <h2 className="mt-10 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">
          Pilih tampilan pemantauan.
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
          Dua tata letak dari satu mesin simulasi yang sama: dashboard lengkap
          untuk analisis, dan konsol operator untuk pemantauan kamera.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {VARIANTS.map((variant) => {
            const Icon = variant.icon;
            return (
              <Link
                key={variant.href}
                href={variant.href}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${variant.accent} text-white shadow-sm`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    {variant.tag}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-bold">{variant.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {variant.desc}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  Buka
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-10 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500">
          <Gauge className="h-3.5 w-3.5" />
          Halaman ini placeholder. Landing page final menyusul.
        </p>
      </main>
    </div>
  );
}
