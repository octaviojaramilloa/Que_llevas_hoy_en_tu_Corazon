import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Pestanas } from "@/components/pestanas";
import "./globals.css";

// La fuente se descarga al compilar y se sirve desde la propia app (no se llama a Google en el navegador).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Un momento con la Palabra",
  description:
    "Cuéntale a Dios lo que llevas hoy y recibe un pasaje bíblico, una reflexión y una oración. También puedes estudiar la Biblia por libro o por tema.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d6eafb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1c2b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <div className="mx-auto max-w-[640px] px-5 pt-6 pb-[70px]">
          <Pestanas />
          {children}
        </div>
      </body>
    </html>
  );
}
