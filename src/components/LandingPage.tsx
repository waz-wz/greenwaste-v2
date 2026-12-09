'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { PublicShell } from '@/components/PublicShell';

const DESKTOP_STEPS = [
  {
    step: '01',
    title: 'Sampah Masuk',
    description: 'Sampah dari TPA dimasukkan ke jalur masuk fasilitas pemilahan.',
  },
  {
    step: '02',
    title: 'Conveyor',
    description: 'Belt conveyor membawa objek melewati stasiun kamera secara stabil.',
  },
  {
    step: '03',
    title: 'Kamera & Vision',
    description: 'Kamera menangkap frame objek, lalu model mendeteksi posisinya.',
  },
  {
    step: '04',
    title: 'Klasifikasi',
    description: 'Objek dikelompokkan ke enam kategori sampah yang didukung.',
  },
  {
    step: '05',
    title: 'Arm Robot',
    description: 'Arm mengambil objek dan memindahkannya ke penampungan.',
  },
  {
    step: '06',
    title: 'Penampungan',
    description: 'Objek masuk ke penampungan sesuai kategori hasil klasifikasi.',
  },
];

const MOBILE_STEPS = [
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

const TECHNOLOGIES = [
  {
    title: 'Computer Vision',
    description: 'Model visi membaca frame dari kamera dan menemukan objek pada conveyor.',
  },
  {
    title: 'Object Detection & Classification',
    description: 'Objek dibatasi, dikenali, lalu diberi label kategori beserta skor keyakinan.',
  },
  {
    title: 'Conveyor System',
    description: 'Belt berjalan membawa objek melewati area tangkap kamera dan arm robot.',
  },
  {
    title: 'Robotic Arm',
    description: 'Arm mengambil objek terklasifikasi dan menempatkannya ke penampungan.',
  },
  {
    title: 'IoT & Device Communication',
    description: 'Perangkat dan backend bertukar status operasional secara terstruktur.',
  },
  {
    title: 'Real-time Monitoring',
    description: 'Dashboard menampilkan aktivitas deteksi dan pemilahan untuk pemantauan.',
  },
];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Kaca: 'Botol, pecahan kaca, dan wadah kaca.',
  Kardus: 'Kardus lipat, dus kemasan, dan karton.',
  Kertas: 'Kertas HVS, koran, dan kemasan kertas.',
  Logam: 'Kaleng minuman, besi ringan, dan aluminium.',
  Organik: 'Sisa makanan, daun, dan bahan organik.',
  Plastik: 'Botol PET, gelas plastik, dan kemasan fleksibel.',
};

export function LandingPage() {
  return (
    <PublicShell menu footer="landing" footerNote="© 2026 GreenWaste · Tahap development">
      {/* Hero */}
      <section className="w-full bg-gw-bg">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 pb-8 pt-7 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:px-12 lg:py-[72px]">
          <div className="flex w-full max-w-[350px] flex-col items-start gap-4 lg:max-w-[640px] lg:gap-6">
            <span className="inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 dark:border-[#065F46] dark:bg-gw-techIcon lg:px-4">
              <span className="h-[6px] w-[6px] rounded-full bg-gw-primary dark:bg-[#34D399] lg:h-[7px] lg:w-[7px]" aria-hidden="true" />
              <span className="text-[12px] font-semibold text-gw-primary dark:text-[#34D399]">
                <span className="lg:hidden">Pemilahan otomatis · TPA</span>
                <span className="hidden lg:inline">Pemilahan otomatis · Implementasi TPA</span>
              </span>
            </span>

            <h1 className="w-full text-[28px] font-semibold leading-[1.16] tracking-[-0.8px] text-gw-ink lg:max-w-[620px] lg:text-[48px] lg:tracking-[-1.2px]">
              Pemilahan Sampah Otomatis untuk TPA
              <span className="hidden lg:inline"> yang Lebih Efisien</span>
            </h1>

            <p className="w-full max-w-[340px] text-[16px] font-normal leading-[1.6] text-gw-body lg:max-w-[550px] lg:leading-[1.65]">
              <span className="lg:hidden">Computer Vision, conveyor, dan arm robot memilah sampah secara otomatis.</span>
              <span className="hidden lg:inline">
                GreenWaste mengintegrasikan Computer Vision, conveyor, dan arm robot untuk mendeteksi,
                mengklasifikasikan, serta memilah sampah secara otomatis.
              </span>
            </p>

            <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
              <Link
                href="/dashboard"
                className="flex h-[46px] w-full items-center justify-center rounded-xl bg-gw-primary px-6 text-[16px] font-semibold text-white transition-colors hover:bg-gw-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary lg:h-auto lg:w-auto lg:py-4"
              >
                Lihat Dashboard
              </Link>
              <a
                href="#cara-kerja"
                className="flex h-[46px] w-full items-center justify-center rounded-xl border border-gw-border bg-gw-card px-6 text-[16px] font-semibold text-gw-ink transition-colors hover:bg-gw-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary lg:h-auto lg:w-auto lg:py-4"
              >
                <span className="lg:hidden">Cara Kerja</span>
                <span className="hidden lg:inline">Pelajari Cara Kerja</span>
              </a>
            </div>

            <p className="flex items-center gap-2 text-[12px] font-normal text-gw-soft">
              <span className="hidden h-[6px] w-[6px] rounded-full bg-[#F59E0B] lg:block" aria-hidden="true" />
              <span className="lg:hidden">Tahap pengembangan · data dashboard masih simulasi</span>
              <span className="hidden lg:inline">
                Tahap pengembangan — data dashboard masih berasal dari simulasi.
              </span>
            </p>
          </div>

          <div className="relative h-[220px] w-full max-w-[350px] shrink-0 overflow-hidden rounded-2xl bg-gw-deep lg:h-[440px] lg:max-w-[640px] lg:rounded-3xl">
            <Image
              src="/assets/figcraft/sorting-line.jpg"
              alt="Arm robot memilah sampah di jalur conveyor"
              fill
              sizes="(min-width: 1024px) 640px, 350px"
              className="object-cover"
              priority
            />

            <div className="absolute left-4 top-4 hidden items-center gap-2 rounded-[24px] bg-[rgba(11,17,32,0.8)] px-3 py-2 lg:flex">
              <span className="h-[6px] w-[6px] rounded-full bg-[#F87171]" aria-hidden="true" />
              <span className="text-[12px] font-bold tracking-[1.2px] text-[#F8FAFC]">LIVE</span>
            </div>
            <div className="absolute right-4 top-4 hidden items-center rounded-[24px] bg-[rgba(11,17,32,0.8)] px-3 py-2 lg:flex">
              <span className="text-[12px] text-[#F8FAFC]">CAM-01 · 30 FPS</span>
            </div>

            <div className="absolute inset-x-0 bottom-0 flex h-12 items-center justify-between bg-[rgba(11,17,32,0.85)] px-4 lg:h-16 lg:px-5">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#F8FAFC] lg:text-[16px]">Conveyor Line A</span>
                <span className="hidden text-[12px] font-normal text-[#94A3B8] lg:block">
                  Camera · Computer Vision · 6 kategori
                </span>
              </div>
              <span className="text-[12px] font-bold tracking-[1px] text-[#34D399] lg:font-semibold lg:tracking-normal">
                <span className="lg:hidden">LIVE</span>
                <span className="hidden lg:inline">Deteksi aktif</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-title"
        className="w-full bg-gw-card"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 py-6 lg:gap-8 lg:px-12 lg:py-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="flex w-full flex-col gap-3 lg:max-w-[720px]">
              <p className="text-[12px] font-semibold tracking-[1.5px] text-gw-primary dark:text-[#34D399]">CARA KERJA</p>
              <h2
                id="cara-kerja-title"
                className="w-full text-[20px] font-semibold leading-[1.2] text-gw-ink lg:max-w-[620px] lg:text-[28px] lg:tracking-[-0.7px]"
              >
                Dari conveyor ke penampungan
                <span className="hidden lg:inline">, tanpa sentuh tangan</span>
              </h2>
            </div>
            <p className="hidden w-full max-w-[380px] text-[16px] leading-[1.6] text-gw-muted lg:block">
              Alur pemilahan berjalan otomatis di fasilitas TPA. Petugas hanya memantau dan merawat sistem.
            </p>
          </div>

          <ol className="flex w-full flex-col gap-4 lg:grid lg:grid-cols-6 lg:gap-3">
            {DESKTOP_STEPS.map((item) => (
              <li
                key={item.step}
                className="hidden flex-col gap-3 rounded-2xl border border-gw-border bg-gw-track p-5 lg:flex"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[12px] font-bold tracking-[1.2px] text-gw-muted">{item.step}</span>
                  <span className="flex h-[26px] w-[26px] items-center justify-center rounded-lg bg-[#ECFDF5] dark:bg-gw-techIcon">
                    <span className="h-2 w-2 rounded-full bg-gw-primary dark:bg-[#34D399]" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-gw-ink">{item.title}</h3>
                <p className="text-[12px] leading-[1.5] text-gw-muted">{item.description}</p>
              </li>
            ))}

            {MOBILE_STEPS.map((item) => (
              <li key={item.step} className="flex w-full items-start gap-3 lg:hidden">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[12px] font-bold leading-none text-gw-primary dark:bg-gw-techIcon dark:text-[#34D399]">
                  {item.step}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="text-[16px] font-semibold text-gw-ink">{item.title}</h3>
                  <p className="text-[12px] leading-[1.5] text-gw-muted">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Teknologi — desktop only. `dark` lokal mengunci token `gw-*` ke nilai gelap
          agar seksi ini tetap permukaan gelap di kedua tema. */}
      <section aria-labelledby="teknologi-title" className="dark hidden w-full bg-gw-bg lg:block">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-12 py-16">
          <div className="flex w-full items-end justify-between gap-10">
            <div className="flex w-full max-w-[700px] flex-col gap-3">
              <p className="text-[12px] font-semibold tracking-[1.5px] text-[#34D399]">TEKNOLOGI</p>
              <h2
                id="teknologi-title"
                className="w-full max-w-[620px] text-[28px] font-semibold leading-[1.2] tracking-[-0.7px] text-gw-ink"
              >
                Enam komponen yang membuat pemilahan berjalan
              </h2>
            </div>
            <p className="w-full max-w-[380px] text-[16px] leading-[1.6] text-gw-muted">
              Kami hanya menampilkan teknologi yang sudah menjadi bagian dari rancangan sistem, bukan klaim
              yang belum terbukti.
            </p>
          </div>

          <div className="grid w-full grid-cols-3 gap-[14px]">
            {TECHNOLOGIES.map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-2 rounded-xl border border-gw-line bg-gw-track p-5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gw-techIcon">
                  <span
                    className="h-3 w-3 rounded-lg border-[1.6px] border-[#34D399]"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="text-[16px] font-semibold text-[#F1F5F9]">{item.title}</h3>
                <p className="text-[12px] leading-[1.55] text-gw-muted">{item.description}</p>
              </div>
            ))}
          </div>

          <p className="text-[12px] text-[#6E7D93]">
            Status implementasi berbeda per komponen. Rincian kemampuan aktual ditampilkan pada dashboard,
            termasuk data yang belum tersedia.
          </p>
        </div>
      </section>

      {/* Kategori */}
      <section id="kategori" aria-labelledby="kategori-title" className="w-full bg-gw-bg">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-5 py-6 lg:gap-7 lg:px-12 lg:py-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="flex w-full flex-col gap-3 lg:max-w-[720px]">
              <p className="text-[12px] font-semibold tracking-[1.5px] text-gw-primary dark:text-[#34D399]">
                <span className="lg:hidden">KATEGORI</span>
                <span className="hidden lg:inline">KATEGORI SAMPAH</span>
              </p>
              <h2
                id="kategori-title"
                className="w-full text-[20px] font-semibold leading-[1.2] text-gw-ink lg:max-w-[560px] lg:text-[28px] lg:tracking-[-0.7px]"
              >
                <span className="lg:hidden">Enam kategori sampah</span>
                <span className="hidden lg:inline">Enam kategori yang dikenali sistem</span>
              </h2>
            </div>
            <p className="hidden w-full max-w-[400px] text-[16px] leading-[1.6] text-gw-soft lg:block">
              Daftar ini mengikuti kategori pada model klasifikasi. Kategori baru tidak ditampilkan sebelum
              model dan mekanisme pemilahan mendukungnya.
            </p>
          </div>

          <ul className="grid w-full grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-[14px]">
            {Object.values(WASTE_CATEGORIES).map((category) => (
              <li
                key={category.id}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-gw-border bg-gw-card p-3 lg:flex-col lg:items-start lg:gap-2 lg:rounded-xl lg:bg-gw-track lg:p-4"
              >
                <div className="flex min-w-0 items-center gap-2 lg:gap-3">
                  <span
                    className="h-[9px] w-[9px] shrink-0 rounded-full lg:hidden"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <span
                    className="hidden h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg lg:flex"
                    style={{ backgroundColor: `${category.color}1F` }}
                    aria-hidden="true"
                  >
                    <span className="h-3.5 w-3.5 rounded-lg" style={{ backgroundColor: category.color }} />
                  </span>
                  <span className="truncate text-[12px] font-semibold text-gw-ink lg:text-[16px]">
                    {category.name}
                  </span>
                </div>
                <p className="hidden max-w-[240px] text-[12px] leading-[1.55] text-gw-muted lg:block">
                  {CATEGORY_DESCRIPTIONS[category.id]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PublicShell>
  );
}
