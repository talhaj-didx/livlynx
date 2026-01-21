import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/lib/store/Provider";
import { ToastProvider } from "@/components/ui/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LivLynx - Premium E-commerce Store",
  description: "Discover amazing products at unbeatable prices. Quality you can trust, delivered to your doorstep.",
  keywords: ["e-commerce", "online shopping", "products", "LivLynx"],
  authors: [{ name: "LivLynx" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "LivLynx",
    title: "LivLynx - Premium E-commerce Store",
    description: "Discover amazing products at unbeatable prices.",
  },
  twitter: {
    card: "summary_large_image",
    title: "LivLynx - Premium E-commerce Store",
    description: "Discover amazing products at unbeatable prices.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
        suppressHydrationWarning
      >
        <StoreProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
