import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { PwaRegister } from "@/components/restaurant/pwa-register";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Urban Platter | Fine Dining, Reimagined.",
  description: "Urban Platter is a premium fine-dining restaurant with warm ambience, chef-led plates and polished table service.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Urban Platter", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0F0F0F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
