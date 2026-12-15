import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { WordQuestProvider } from "@/context/WordQuestContext";
import { AppShell } from "@/components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WordQuest — Learn. Play. Master.",
  description:
    "Kelime öğrenme, dil eğitimi, sınav hazırlığı, oyunlaştırma, sosyal rekabet ve yapay zekâ destekli kişisel gelişim platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <WordQuestProvider>
          <AppShell>{children}</AppShell>
        </WordQuestProvider>
      </body>
    </html>
  );
}
