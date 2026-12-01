import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Arzhie Zhafran — Backend & Full-Stack Developer",
    template: "%s | Arzhie.dev",
  },
  description:
    "Portfolio of Arzhie Zhafran, a backend and full-stack developer building scalable APIs, cross-platform apps, and multimodal AI systems.",
  keywords: ["Arzhie Zhafran", "portfolio", "software engineer", "AI", "backend", "fullstack", "Next.js", "Supabase"],
  openGraph: {
    type: "website",
    title: "Arzhie Zhafran — Backend & Full-Stack Developer",
    description:
      "Portfolio of Arzhie Zhafran, a backend and full-stack developer building scalable APIs, cross-platform apps, and multimodal AI systems.",
    siteName: "Arzhie.dev",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Arzhie Zhafran — Arzhie.dev" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arzhie Zhafran — Backend & Full-Stack Developer",
    description:
      "Portfolio of Arzhie Zhafran, a backend and full-stack developer building scalable APIs, cross-platform apps, and multimodal AI systems.",
    images: ["/opengraph-image"],
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
