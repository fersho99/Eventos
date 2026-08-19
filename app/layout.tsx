import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/use-auth";
import { ThemeProvider } from "@/lib/theme/theme-provider";
import { themeInitScript } from "@/lib/theme/init-script";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CookieBanner } from "@/components/cookies/cookie-banner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FiestaExpert - Reserva salones, sonido y animadores",
    template: "%s · FiestaExpert",
  },
  description:
    "Encuentra salones, equipos de sonido y animadores profesionales cerca de ti. Busca, compara y reserva tu evento en solo tres clics.",
  applicationName: "FiestaExpert",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f9fc",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${montserrat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <script
          dangerouslySetInnerHTML={{ __html: themeInitScript() }}
        />
        <ThemeProvider>
          <AuthProvider>
            <a
              href="#contenido"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-sans focus:text-label-md focus:text-on-primary"
            >
              Saltar al contenido
            </a>
            <Header />
            <main id="contenido" className="flex-1">
              {children}
            </main>
            <Footer />
            <CookieBanner />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}