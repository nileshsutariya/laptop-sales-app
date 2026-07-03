import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import ToasterProvider from '@/components/ToasterProvider';

export const metadata = {
  title: 'LaptopSales — Sales Operations Console',
  description: 'Manage contacts, catalog, quotes and users for the laptop sales business.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 font-sans text-slate-100">
        <AuthProvider>
          <Navbar />
          <ToasterProvider />
          <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
