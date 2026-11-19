import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://stocklumar.pt';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "StockLumar - Gestão de Equipamentos, Plantas Interativas & Amortização 2 Anos",
    template: "%s | StockLumar",
  },
  description: "Plataforma profissional de gestão de inventário, plantas baixas dinâmicas, mapeamento visual com Excel, etiquetas com QR Code, orçamentos em PDF e cálculo de amortização de máquinas em 24 meses.",
  keywords: [
    "gestão de stocks",
    "amortização de máquinas",
    "ROI equipamentos",
    "plantas de armazém",
    "etiquetas QR Code",
    "orçamentos em PDF",
    "importar excel inventário",
    "Lumar Agency",
    "software construção civil",
    "gestão de estaleiros"
  ],
  authors: [{ name: "Lumar Agency", url: "https://lumaragency.pt" }],
  creator: "Lumar Agency",
  publisher: "Lumar Agency",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "pt_PT",
    url: siteUrl,
    siteName: "StockLumar Pro",
    title: "StockLumar - Gestão de Stocks, Plantas & Amortização de Máquinas",
    description: "Controlo inteligente de património com plantas dinâmicas, sincronização Excel, leitura de QR Code e cálculo de amortização a 2 anos.",
    images: [
      {
        url: "/stockontinente_icon.png",
        width: 512,
        height: 512,
        alt: "StockLumar - Gestão de Equipamentos e Plantas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StockLumar - Gestão de Stocks, Plantas & Amortização",
    description: "Plataforma de gestão de inventário, plantas e ROI de equipamentos industriais.",
    images: ["/stockontinente_icon.png"],
    creator: "@lumaragency",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "StockLumar",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web, Android, iOS",
        "description": "Sistema de gestão de armazéns, mapeamento de artigos em plantas interativas, inventário com Excel, QR Code e amortização a 2 anos.",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "EUR"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Lumar Agency",
          "url": "https://lumaragency.pt"
        }
      },
      {
        "@type": "LocalBusiness",
        "name": "StockLumar - Soluções Industriais & Obras Lda",
        "image": `${siteUrl}/stockontinente_icon.png`,
        "url": siteUrl,
        "telephone": "+351210999888",
        "priceRange": "€€",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Zona Industrial da Maia, Pavilhão 14",
          "addressLocality": "Maia",
          "postalCode": "4470-000",
          "addressCountry": "PT"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 41.2333,
          "longitude": -8.6167
        }
      }
    ]
  };

  return (
    <html
      lang="pt"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50">{children}</body>
    </html>
  );
}
