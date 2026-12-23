import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Pestanas } from "@/components/pestanas";
import { cuentasActivas } from "@/lib/cuenta/activas";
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
          <footer className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px]">
            {cuentasActivas() && (
              <Link
                href="/cuenta"
                className="inline-flex min-h-11 items-center font-semibold text-azul hover:underline"
              >
                Mi cuenta
              </Link>
            )}
            <Link
              href="/privacidad"
              className="inline-flex min-h-11 items-center text-texto-suave hover:underline"
            >
              Política de tratamiento de datos
            </Link>
          </footer>
        </div>
      </body>
    </html>
  );
}
