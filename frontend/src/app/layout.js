import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "UniVote | College Election Portal",
  description: "Secure, transparent, and verified online college voting platform.",
};

import { ClerkProvider } from '@clerk/nextjs';
import { AuthProvider } from '../context/AuthContext';
import Footer from '../components/Footer';

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased bg-slate-50 text-slate-900`}
      >
        <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
          <AuthProvider>
            <div className="flex-1 flex flex-col min-h-screen">
              {children}
              <Footer />
            </div>
          </AuthProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
