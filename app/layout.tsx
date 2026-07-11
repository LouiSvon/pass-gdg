import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDG Marseille — Pass Digital",
  description: "Carte de membre digitale certifiée par GDG Marseille"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="font-sans text-gdg-black antialiased">{children}</body>
    </html>
  );
}
