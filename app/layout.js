import { Inter } from "next/font/google";
import "./globals.css";

export const instant = false;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Dynamiske Noter",
    template: "%s | Dynamiske Noter",
  },
  description: "App lavet i et skole eksamens projekt",
};

// Sætter dokumentets sprog, globale skrifttyper og indholdet for alle sider.
export default function RootLayout({ children }) {
  return (
    <html lang="da" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
