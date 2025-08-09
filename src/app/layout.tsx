import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Meu Sorteio",
  description: "Sorteios por número e por lista",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <footer className="mt-16 border-t border-gray-200 dark:border-gray-800">
          <div className="mx-auto max-w-3xl px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Criado por{' '}
            <a
              href="https://wa.me/5521991433398"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-4 hover:no-underline"
            >
              Max Wesley
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
