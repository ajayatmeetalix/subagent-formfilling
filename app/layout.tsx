import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Suspense } from 'react'
import { Toaster } from 'sonner'
import { FeedbackProvider } from '@/components/feedback/FeedbackProvider'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'SAUL-Manac - Institutional & Jurisdictional Probate Intelligence',
  description: 'SAUL-Manac is the institutional research platform for probate professionals. Search probate courts and the banks, brokerages, insurers, and loan servicers holding your decedent\'s assets — filter by jurisdiction, county, or institution.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`font-sans antialiased`}>
        <FeedbackProvider>
          <Suspense fallback={<div>Loading...</div>}>
            {children}
          </Suspense>
          <Toaster position="bottom-right" richColors closeButton />
        </FeedbackProvider>
        <Analytics />
      </body>
    </html>
  )
}
