import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./index.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { ReduxProvider } from "@/components/ReduxProvider";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Toaster } from "sonner";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Baha Kids",
  description: "Baha Kids E-Commerce Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${jost.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Briem+Hand:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col font-secondary bg-white text-brand-accent-2">
        <ReduxProvider>
          <SmoothScrollProvider>
            {/* Header */}
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          {/* Mobile Bottom Navigation Bar */}
          <MobileBottomNav />
          <Toaster
            position="top-right"
            toastOptions={{
              className:
                "!bg-white/70 !backdrop-blur-xl !text-[#292240] !border !border-white/60 !rounded-2xl !shadow-[0_12px_32px_rgba(13,3,174,0.12)] !font-secondary !text-sm !px-4 !py-3",
            }}
          />
          </SmoothScrollProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
