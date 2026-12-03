import type { Metadata } from 'next';
import './globals.css';
import { WasteProvider } from '@/context/WasteContext';

export const metadata: Metadata = {
  title: 'GreenWaste - Pemilah Sampah Pintar',
  description:
    'Dasbor pemantauan dan kontrol mesin pemilah sampah otomatis yang mudah digunakan.',
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen bg-[#f5f7f6] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 antialiased transition-colors duration-200 selection:bg-emerald-500 selection:text-white">
        <WasteProvider>{children}</WasteProvider>
      </body>
    </html>
  );
}
