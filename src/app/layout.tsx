import type { Metadata } from "next";
import { Toaster } from "sonner";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "MENTOR COURTAGE V3.0 — Gestion Courtage & Souscription ASACI Centurion",
  description:
    "Plateforme complète de gestion de cabinet de courtage automobile en Côte d'Ivoire, intégrée à l'API Souscription Centurion v1.0 (ASACI Technologies).",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
          <Toaster richColors position="top-right" />
        </StoreProvider>
      </body>
    </html>
  );
}
