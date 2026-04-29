import type { Metadata } from "next"
import { Inter, Cormorant_Garamond } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Toaster } from "sonner"
import { FeedbackProvider } from "@/components/feedback/FeedbackProvider"
import "./globals.css"

// Body — humanist sans, fallback for the proprietary BeausiteClassic.
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
})

// Display — editorial serif, fallback for the proprietary MakeWay.
// Headings stay weight 400; hierarchy is built from size + tracking.
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  title: "SAUL-Manac - Institutional & Jurisdictional Probate Intelligence",
  description:
    "SAUL-Manac is the institutional research platform for probate professionals. Search probate courts and the banks, brokerages, insurers, and loan servicers holding your decedent's assets — filter by jurisdiction, county, or institution.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} bg-background`}>
      <body className="font-sans antialiased">
        <FeedbackProvider>
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
          <Toaster position="bottom-right" richColors closeButton />
        </FeedbackProvider>
        <Analytics />
      </body>
    </html>
  )
}
