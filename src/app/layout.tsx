import type { Metadata } from 'next';
import {
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'ABSURD.AI — Conceptual Art & Surrealist Ready-Made Studio',
  description:
    'Museum-grade conceptual sculpture generator featuring 15 surrealist themes, minimalist cyclorama & white cube stages, anti-gravity physics, layer-locked regeneration, and kinetic micro-motion GIF exports.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#0B0B0D] text-[#F4F4F0] antialiased selection:bg-[#F4F4F0] selection:text-[#0B0B0D]">
        {children}
      </body>
    </html>
  );
}
