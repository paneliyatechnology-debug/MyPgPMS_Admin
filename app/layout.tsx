import type { Metadata } from 'next';
import 'primereact/resources/themes/lara-light-teal/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import './globals.css';
import { PrimeProvider } from '@/components/providers/prime-provider';

export const metadata: Metadata = {
  title: {
    default: 'MYPGPMS Super Admin',
    template: '%s | MYPGPMS Super Admin',
  },
  description: 'MYPGPMS Platform Operations & Product Management Super Admin Portal',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/mypgpms-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="min-h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/mypgpms-icon.png" />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen w-full flex flex-col font-sans bg-[#f7f7f5] text-gray-900 antialiased"
      >
        <PrimeProvider>{children}</PrimeProvider>
      </body>
    </html>
  );
}
