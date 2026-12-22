import {
  DM_Sans,
  Fraunces,
  Geist_Mono,
  Pacifico,
  Poppins,
} from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { SITE_CONFIG, SITE_THEME, SITE_URL } from '@/lib/siteConfig';

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
});

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const fraunces = Fraunces({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['800'],
});

const pacifico = Pacifico({
  variable: '--font-script',
  subsets: ['latin'],
  weight: ['400'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_CONFIG.name,
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
  },
};

export default function RootLayout({ children }) {
  const themeClass =
    SITE_THEME === 'christmas' ? 'theme-christmas' : 'theme-default';

  return (
    <html
      lang="en"
      className={`${themeClass} ${dmSans.variable} ${poppins.variable} ${fraunces.variable} ${pacifico.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-cream)] text-[var(--text-espresso)] text-base">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
