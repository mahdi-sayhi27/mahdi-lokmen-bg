import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ThemeProvider from "@/components/shared/theme-provider";
import SiteShell from "@/components/shared/site-shell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mathspourbg.tn"),
  title: "Maths Pour BG ",
  description:
      "Une Plateforme éducative pionnière dédiée à l'enseignement des mathématiques au profit des étudiants de BG en Tunisie",
    
  keywords: [
    "mathématiques",
    "BG1",
    "BG2",
    "cours",
    "Tunisie",
    "baccalauréat",
    "maths",
    "préparation",
    "examens",
  ],
  authors: [{ name: "Maths Pour BG" }],
  creator: "Maths Pour BG",
  openGraph: {
    type: "website",
    locale: "fr_TN",
    url: "https://mathspourbg.tn",
    siteName: "Maths Pour BG",
    title: "Maths Pour BG ",
    description:
      "Une Plateforme éducative pionnière dédiée à l'enseignement des mathématiques au profit des étudiants de BG en tunisie",
    images: [
      {
        url: "/logo22.webp",
        width: 1200,
        height: 630,
        alt: "Maths Pour BG",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maths Pour BG ",
    description:
      "Une Plateforme éducative pionnière dédiée à l'enseignement des mathématiques au profit des étudiants de BG en tunisie",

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

const themeScript = `
  try {
    if (localStorage.getItem('theme') === 'light' && !window.location.pathname.startsWith('/admin')) {
      document.documentElement.classList.add('light');
    }
  } catch(e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${poppins.variable}`} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/logo22.svg" />
        <meta name="theme-color" content="#030712" />
        <Script id="theme-script" strategy="beforeInteractive">
          {themeScript}
        </Script>
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
