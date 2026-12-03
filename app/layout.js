import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

export const instant = false;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Dynamiske Noter",
  description: "App lavet i et skole eksamens projekt",
};

// Sætter dokumentets sprog, globale skrifttyper og indholdet for alle sider.
export default function RootLayout({ children }) {
  return (
    <html lang="da" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
