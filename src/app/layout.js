import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ParticleBackground from '@/components/ParticleBackground';

export const metadata = {
  title: 'H4ss — Security Research & Portfolio',
  description: 'Cybersecurity blog, portfolio, and write-ups by H4ss. Exploring vulnerabilities, PoCs, and security research.',
  keywords: ['cybersecurity', 'security research', 'CTF', 'write-ups', 'PoC', 'H4ss'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ParticleBackground />
        <Navbar />
        <main style={{ paddingTop: 'var(--nav-height)', minHeight: '100vh' }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
