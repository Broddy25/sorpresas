import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dar Sorpresa — Sistema de sorpresas mensuales",
  description: "Inscripción de miembros, lectura de captures de depósito, 12 sorpresas el día 1 e informe el día 2 a lochitaclub@gmail.com.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
