import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { PwaRegister } from "@/components/restaurant/pwa-register";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Urban Platter | Scan. Order. Relax.",
  description: "Premium QR-based dine-in restaurant ordering platform with secure table sessions, UPI verification, kitchen and cashier dashboards.",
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
