import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://www.quinsac.cl";
const SITE_TITLE =
  "Quinsac Limitada | Ingeniería, consultoría ambiental y montaje industrial";
const SITE_DESCRIPTION =
  "Más de 15 años integrando ingeniería, consultoría y gestión ambiental, soluciones aéreas con drones y montaje industrial para minería, celulosa, energía y refinerías. Sedes en Los Ángeles y Calama, Chile.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: "Quinsac Limitada",
  keywords: [
    "Quinsac Limitada",
    "ingeniería industrial Chile",
    "consultoría ambiental",
    "soluciones aéreas con drones",
    "montaje industrial",
    "Los Ángeles Biobío",
    "Calama Antofagasta",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "Quinsac Limitada",
    locale: "es_CL",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
