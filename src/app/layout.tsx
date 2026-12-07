import type { Metadata, Viewport } from "next";
import { Italiana, Albert_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Abas } from "@/components/Abas";
import { Nuvem } from "@/components/Nuvem";

const display = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const texto = Albert_Sans({ subsets: ["latin"], variable: "--font-texto" });

export const metadata: Metadata = {
  title: "Nosso casamento",
  description: "Checklist, orçamento, convidados e fornecedores do casamento.",
  appleWebApp: { capable: true, title: "Casamento", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#edf0f4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${texto.variable}`}>
      <body>
        <Nuvem />
        <div className="app">
          <Suspense fallback={<div className="tela" aria-busy="true" />}>{children}</Suspense>
          <Suspense fallback={<nav className="abas" aria-label="Navegação principal" />}>
            <Abas />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
