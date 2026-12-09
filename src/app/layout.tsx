import type { Metadata } from 'next';
import './globals.css';
import { WasteProvider } from '@/context/WasteContext';
import { ThemeProvider } from '@/context/ThemeContext';

export const metadata: Metadata = {
  title: 'GreenWaste - Pemilah Sampah Pintar',
  description:
    'Dasbor pemantauan dan kontrol mesin pemilah sampah otomatis yang mudah digunakan.',
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
};

/**
 * Skrip pra-hidrasi: memasang class `dark` di <html> selama parsing HTML,
 * sebelum paint pertama. Default terang bila belum ada preferensi tersimpan.
 */
const THEME_BOOT_SCRIPT = `(function(){try{var d=window.localStorage.getItem('greenwaste-theme')==='dark';var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }}
        />
      </head>
      <body className="bg-[#f5f7f6] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 antialiased transition-colors duration-200 selection:bg-emerald-500 selection:text-white">
        <ThemeProvider>
          <WasteProvider>{children}</WasteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
