import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";
import { Casilla } from "@/components/Casilla";
import { NavegacionCabecera, NavegacionMovil } from "@/components/Navegacion";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Popunder } from "@/components/Popunder";
import { isProductionAnalyticsEnvironment } from "@/lib/analytics";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  // El eje de ancho da los titulares estrechos sin cargar una segunda familia.
  axes: ["wdth"],
});

const TITLE = `${SITE_NAME}: qué prometió tu alcalde y qué cumple`;
const analyticsEnabled = isProductionAnalyticsEnvironment({
  nodeEnv: process.env.NODE_ENV,
  vercelEnv: process.env.VERCEL_ENV,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
    languages: {
      "x-default": SITE_URL,
      es: SITE_URL,
      "es-PE": SITE_URL,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "es",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const PIE = [
  {
    titulo: "Sigue a tu autoridad",
    enlaces: [
      ["/distrito", "Mi distrito"],
      ["/preguntar", "Preguntar a los planes"],
      ["/noticias", "Noticias"],
    ],
  },
  {
    titulo: "Elecciones 2026",
    enlaces: [
      ["/alcaldes", "Candidatos a alcalde"],
      ["/candidato", "Candidatos presidenciales"],
      ["/a-ciegas", "Versus a ciegas"],
    ],
  },
  {
    titulo: "El proyecto",
    enlaces: [
      ["/guias/como-trabajamos", "Cómo trabajamos"],
      ["/guias", "Guías"],
      ["/apoyanos", "Apóyanos"],
    ],
  },
] as const;

function Marca() {
  return (
    <Link
      prefetch={false}
      href="/"
      className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap text-lg font-extrabold tracking-tight [font-stretch:88%]"
    >
      <Casilla marcada className="size-7" />
      Versus Electoral
    </Link>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={archivo.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="font-sans">
        <a className="skip-link" href="#main-content">Saltar al contenido principal</a>
        {analyticsEnabled ? <GoogleAnalytics /> : null}
        <header className="border-b border-linea bg-hoja pt-[env(safe-area-inset-top)] md:sticky md:top-0 md:z-40">
          <div className="contenedor flex min-h-16 items-center justify-between gap-3">
            <Marca />
            <NavegacionCabecera />
            <Link
              prefetch={false}
              href="/apoyanos"
              data-analytics-cta="support"
              data-analytics-location="header"
              className="enlace inline-flex min-h-11 items-center"
            >
              Apóyanos
            </Link>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>{children}</main>
        <footer className="mt-20 bg-tinta text-white max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]">
          <div className="contenedor grid gap-10 py-12 md:grid-cols-[1.4fr_2fr]">
            <div>
              <p className="titular text-2xl">Elegir dura un día. Vigilar, cuatro años.</p>
              <p className="mt-3 max-w-sm text-white/80">
                Proyecto independiente, sin dinero de partidos ni del Estado. Usamos datos del JNE y la ONPE, y enlazamos
                siempre la fuente.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {PIE.map((columna) => (
                <div key={columna.titulo}>
                  <h2 className="font-bold">{columna.titulo}</h2>
                  <ul className="mt-2">
                    {columna.enlaces.map(([href, label]) => (
                      <li key={href}>
                        <Link
                          prefetch={false}
                          href={href}
                          className="inline-flex min-h-11 items-center text-white/80 underline-offset-4 hover:text-white hover:underline"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="contenedor border-t border-white/20 py-5 text-sm text-white/80">
            {SITE_NAME}, {new Date().getFullYear()}. Hecho por{" "}
            <a
              href="https://www.onilabs.site/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white underline underline-offset-4"
            >
              OniLabs
            </a>
            .
          </div>
        </footer>
        <NavegacionMovil />
        {analyticsEnabled ? <Popunder /> : null}
      </body>
    </html>
  );
}
