import type { Metadata, Viewport } from "next";
import { PreferencesProvider } from "@/components/providers/PreferencesProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arcanum — The Mind Oracle",
  description:
    "Think of any character. Answer Yes or No. Watch Lumen divine who hides in your thoughts.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Arcanum — The Mind Oracle",
    description: "Can Lumen guess your character?",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0b14" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-dvh">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
