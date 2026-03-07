'use client';

import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ParticleBackground from '@/components/ParticleBackground';
import { LanguageProvider } from '@/lib/LanguageContext';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>H4ss — Security Research &amp; Portfolio</title>
        <meta name="description" content="Cybersecurity blog, portfolio, and write-ups by H4ss. Exploring vulnerabilities, PoCs, and security research." />
        <meta name="keywords" content="cybersecurity, security research, CTF, write-ups, PoC, H4ss" />
      </head>
      <body>
        <LanguageProvider>
          <ParticleBackground />
          <Navbar />
          <main style={{ paddingTop: 'var(--nav-height)', minHeight: '100vh' }}>
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
