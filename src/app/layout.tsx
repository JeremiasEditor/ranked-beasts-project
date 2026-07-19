import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  title: "Ranked Beasts — Coliseu Manager",
  description: "Plataforma premium de gerenciamento de clãs do Coliseu de Brawlhalla",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
