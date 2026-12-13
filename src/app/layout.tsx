import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/hooks/useTheme';

const SITE_URL = 'https://rustlab.rs';
const PAGE_TITLE = 'RustLab — Interactive Rust Learning & Documentation';
const OG_TITLE = 'RustLab — Learn, Experiment, Master Rust';
const PAGE_DESCRIPTION =
  'Master Rust through structured documentation, interactive code experiments, visual explanations of ownership and memory management, and hands-on programming challenges.';
const OG_DESCRIPTION =
  'An interactive Rust learning platform. Explore concepts, visualize memory, experiment with code, and master systems programming.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'RustLab',
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    'Rust',
    'Learn Rust',
    'Rust Documentation',
    'Rust Programming',
    'Ownership',
    'Borrowing',
    'Lifetimes',
    'Rust Playground',
    'Systems Programming',
    'Rust Tutorials',
  ],
  authors: [{ name: 'Tanweer', url: 'https://github.com/npm-run-tanweer' }],
  alternates: {
    canonical: '/',
  },
  other: {
    tagline: "Understand Rust. Don't just write it.",
  },
  openGraph: {
    type: 'website',
    siteName: 'rustlab.rs',
    url: `${SITE_URL}/`,
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: [
      {
        url: '/landing/share.png',
        width: 1200,
        height: 630,
        alt: "Ferris the Rustacean on rustlab.rs. Understand Rust. Don't just write it.",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: ['/landing/share.png'],
  },
  icons: {
    icon: [{ url: '/mascot/cuddlyferris.svg', type: 'image/svg+xml' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafbf9' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme') || 'system';
    var sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (stored === 'light' || stored === 'dark') ? stored : (sysDark ? 'dark' : 'light');
    var root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.classList.toggle('dark', resolved === 'dark');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta && (stored === 'light' || stored === 'dark')) meta.setAttribute('content', stored);
  } catch (e) {}
})();
`;

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'RustLab',
      alternateName: 'rustlab.rs',
      publisher: { '@id': `${SITE_URL}/#author` },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'RustLab',
      alternateName: 'rustlab.rs',
      url: `${SITE_URL}/`,
      description: PAGE_DESCRIPTION,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web, macOS, Linux, Windows',
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      codeRepository: 'https://github.com/npm-run-tanweer/rustlab',
      sameAs: ['https://github.com/npm-run-tanweer/rustlab'],
      screenshot: `${SITE_URL}/landing/share.png`,
      keywords:
        'Rust, Learn Rust, Rust Documentation, Ownership, Borrowing, Lifetimes, Rust Playground, Systems Programming',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@id': `${SITE_URL}/#author` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#author`,
      name: 'Tanweer',
      url: 'https://github.com/npm-run-tanweer',
      sameAs: ['https://github.com/npm-run-tanweer'],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link
          rel="preload"
          href="/fonts/inter-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/jetbrains-mono-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/GeistPixel-Circle.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="icon" type="image/svg+xml" href="/mascot/cuddlyferris.svg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg-primary text-text-primary">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
