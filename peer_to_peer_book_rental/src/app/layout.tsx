import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { prisma } from "@/lib/prisma";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pragati Peer Rentals",
  description: "Peer-to-peer book rental platform exclusively for Pragati Engineering College.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch global settings
  let settings = await prisma.appSetting.findUnique({
    where: { id: "global" }
  });

  if (!settings) {
    settings = {
      id: "global",
      logoUrl: "",
      backgroundColor: "#0f172a",
      appTitle: "Pragati Peer Rentals",
      accentColor: "#3b82f6"
    };
  }

  return (
    <html lang="en">
      <body className={inter.className}>
        <style dangerouslySetInnerHTML={{
          __html: `
            :root {
              --bg-color: ${settings.backgroundColor};
              --accent-color: ${settings.accentColor};
            }
          `
        }} />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
